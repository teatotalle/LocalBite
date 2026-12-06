import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAuth} from './AuthContext';

export type CartLine = { id: string; restaurantId: string; restaurantName: string; itemName: string; unitPrice: number; quantity: number; image?: string };
export type SavedAddress = {
  id: string; label: 'Home' | 'Work' | 'Other'; nickname: string; formattedAddress: string;
  building: string; apartment: string; postalCode: string; directions: string; receiverFirstName: string;
  receiverLastName: string; phone: string; latitude: number | null; longitude: number | null;
  createdAt: string;
};
export type DemoOrder = { id: string; restaurantName: string; deliveryAddress: string; customerName: string; method: 'Delivery' | 'Pickup'; total: number; items: CartLine[]; deliveryInstruction?: string; deliveryNote?: string; paymentMethod?: 'UPI' | 'COD' | 'Card' | 'Wallet'; createdAt: string; status: 'Preparing' | 'On the way' | 'Delivered' | 'Cancelled' };
type PersistedAppState = { items: CartLine[]; selectedLocality: string; deliveryAddress: string; demoOrders: DemoOrder[]; savedAddresses?: SavedAddress[]; activeAddressId?: string | null; favoriteRestaurantIds?: string[] };
type AppContextValue = {
  items: CartLine[]; addItem: (line: Omit<CartLine, 'quantity'>, replaceExisting?: boolean) => boolean; setQuantity: (id: string, quantity: number) => void;
  clearCart: () => void; itemCount: number; subtotal: number; selectedLocality: string; setSelectedLocality: (value: string) => void;
  deliveryAddress: string; setDeliveryAddress: (value: string) => void; stateReady: boolean; demoOrders: DemoOrder[];
  savedAddresses: SavedAddress[]; activeAddressId: string | null; activeAddress: SavedAddress | null;
  favoriteRestaurantIds: string[]; toggleFavorite: (restaurantId: string) => void; isFavorite: (restaurantId: string) => boolean;
  saveAddress: (address: Omit<SavedAddress, 'id' | 'createdAt'> & { id?: string }) => SavedAddress;
  selectAddress: (id: string) => void; removeAddress: (id: string) => void;
  createDemoOrder: (details: { customerName: string; method: 'Delivery' | 'Pickup'; deliveryInstruction?: string; deliveryNote?: string; paymentMethod?: 'UPI' | 'COD' | 'Card' | 'Wallet' }) => DemoOrder | null;
  cancelDemoOrder: (orderId: string) => boolean;
};
const STORAGE_KEY = '@localfood/app-state-v1';
const DEFAULT_LOCALITY = '';
const KNOWN_LOCALITIES = ['Marthandam','Kulasekharam','Kuzhithurai','Karungal','Thiruvattar','Aattur','Attur','Colachel','Monday Market'];
const detectLocality = (address: string) => KNOWN_LOCALITIES.find(name => address.toLowerCase().includes(name.toLowerCase())) || '';
const AppContext = createContext<AppContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const {session}=useAuth();
  const storageKey=session?.user.id ? STORAGE_KEY+':'+session.user.id : STORAGE_KEY+':guest';
  const hydratedKey=useRef<string|null>(null);
  const [items, setItems] = useState<CartLine[]>([]);
  const [selectedLocality, setSelectedLocality] = useState(DEFAULT_LOCALITY);
  const [deliveryAddress, setDeliveryAddressState] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [activeAddressId, setActiveAddressId] = useState<string | null>(null);
  const [demoOrders, setDemoOrders] = useState<DemoOrder[]>([]);
  const [favoriteRestaurantIds, setFavoriteRestaurantIds] = useState<string[]>([]);
  const [stateReady, setStateReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    setStateReady(false);
    setItems([]); setSelectedLocality(DEFAULT_LOCALITY); setDeliveryAddressState(''); setSavedAddresses([]); setActiveAddressId(null); setDemoOrders([]); setFavoriteRestaurantIds([]);

    const restore = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<PersistedAppState>;
        if (!mounted) return;
        if (Array.isArray(saved.items)) setItems(saved.items.filter((item): item is CartLine => Boolean(item && typeof item.id === 'string' && typeof item.restaurantId === 'string' && typeof item.restaurantName === 'string' && typeof item.itemName === 'string' && Number.isFinite(item.unitPrice) && item.unitPrice >= 0 && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99)));
        if (typeof saved.deliveryAddress === 'string') setDeliveryAddressState(saved.deliveryAddress);
        if (typeof saved.selectedLocality === 'string') setSelectedLocality(saved.selectedLocality);
        if (Array.isArray(saved.savedAddresses)) setSavedAddresses(saved.savedAddresses.filter((a): a is SavedAddress => Boolean(a && typeof a.id === 'string' && typeof a.formattedAddress === 'string' && ['Home','Work','Other'].includes(a.label))));
        if (typeof saved.activeAddressId === 'string') setActiveAddressId(saved.activeAddressId);
        if (Array.isArray(saved.favoriteRestaurantIds)) setFavoriteRestaurantIds(saved.favoriteRestaurantIds.filter((id): id is string => typeof id === 'string'));
        if (Array.isArray(saved.demoOrders)) setDemoOrders(saved.demoOrders.filter((order): order is DemoOrder => Boolean(order && typeof order.id === 'string' && typeof order.customerName === 'string' && typeof order.restaurantName === 'string' && (typeof order.deliveryAddress === 'string' || typeof (order as unknown as { locality?: unknown }).locality === 'string') && (order.method === 'Delivery' || order.method === 'Pickup') && Number.isFinite(order.total) && Array.isArray(order.items))).map(order => {
          const legacy = order as DemoOrder & { locality?: string };
          return { ...order, deliveryAddress: legacy.deliveryAddress || legacy.locality || '' };
        }));
      } catch { /* Ignore corrupt local cache and start clean. */ }
      finally { if (mounted) { hydratedKey.current=storageKey; setStateReady(true); } }
    };
    void restore();
    return () => { mounted = false; };
  }, [storageKey]);
  useEffect(() => {
    if (!stateReady || hydratedKey.current !== storageKey) return;
    const state: PersistedAppState = { items, selectedLocality, deliveryAddress, demoOrders, savedAddresses, activeAddressId, favoriteRestaurantIds };
    AsyncStorage.setItem(storageKey, JSON.stringify(state)).catch(() => {});
  }, [items, selectedLocality, deliveryAddress, demoOrders, savedAddresses, activeAddressId, favoriteRestaurantIds, stateReady, storageKey]);
  const activeAddress = useMemo(() => savedAddresses.find(a => a.id === activeAddressId) || null, [savedAddresses, activeAddressId]);
  const setDeliveryAddress = useCallback((value: string) => setDeliveryAddressState(value), []);
  const saveAddress = useCallback((input: Omit<SavedAddress, 'id' | 'createdAt'> & { id?: string }) => {
    const entry: SavedAddress = { ...input, id: input.id || `ADDR-${Date.now().toString(36)}`, createdAt: new Date().toISOString() };
    setSavedAddresses(current => current.some(a => a.id === entry.id) ? current.map(a => a.id === entry.id ? entry : a) : [entry, ...current]);
    setActiveAddressId(entry.id);
    setDeliveryAddressState(entry.formattedAddress);
    const locality = detectLocality(entry.formattedAddress); if (locality) setSelectedLocality(locality === 'Attur' ? 'Aattur' : locality);
    return entry;
  }, [storageKey]);
  const selectAddress = useCallback((id: string) => {
    const found = savedAddresses.find(a => a.id === id);
    if (!found) return;
    setActiveAddressId(id);
    setDeliveryAddressState(found.formattedAddress);
    const locality = detectLocality(found.formattedAddress); if (locality) setSelectedLocality(locality === 'Attur' ? 'Aattur' : locality);
  }, [savedAddresses]);
  const removeAddress = useCallback((id: string) => {
    setSavedAddresses(current => current.filter(a => a.id !== id));
    if (activeAddressId === id) {
      const next = savedAddresses.find(a => a.id !== id);
      setActiveAddressId(next?.id || null);
      setDeliveryAddressState(next?.formattedAddress || '');
    }
  }, [activeAddressId, savedAddresses]);
  const toggleFavorite = useCallback((restaurantId: string) => setFavoriteRestaurantIds(current => current.includes(restaurantId) ? current.filter(id => id !== restaurantId) : [...current, restaurantId]), []);
  const isFavorite = useCallback((restaurantId: string) => favoriteRestaurantIds.includes(restaurantId), [favoriteRestaurantIds]);
  const addItem = useCallback((line: Omit<CartLine, 'quantity'>, replaceExisting = false): boolean => {
    if (replaceExisting) { setItems([{ ...line, quantity: 1 }]); return true; }
    if (items.some(item => item.restaurantId !== line.restaurantId)) return false;
    setItems(current => {
      const found = current.find(item => item.id === line.id);
      return found ? current.map(item => item.id === line.id ? { ...item, quantity: Math.min(item.quantity + 1, 99) } : item) : [...current, { ...line, quantity: 1 }];
    });
    return true;
  }, [items]);
  const setQuantity = (id: string, quantity: number) => setItems(current => quantity <= 0 ? current.filter(item => item.id !== id) : current.map(item => item.id === id ? { ...item, quantity: Math.min(quantity, 99) } : item));
  const cancelDemoOrder = useCallback((orderId: string): boolean => {
    const order = demoOrders.find(entry => entry.id === orderId);
    if (!order || order.status !== 'Preparing') return false;
    const ageMs = Date.now() - new Date(order.createdAt).getTime();
    if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 4 * 60 * 1000) return false;
    setDemoOrders(current => current.map(entry => entry.id === orderId ? { ...entry, status: 'Cancelled' } : entry));
    return true;
  }, [demoOrders]);
  const createDemoOrder = useCallback((details: { customerName: string; method: 'Delivery' | 'Pickup'; deliveryInstruction?: string; deliveryNote?: string; paymentMethod?: 'UPI' | 'COD' | 'Card' | 'Wallet' }) => {
    if (!items.length) return null;
    const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const order: DemoOrder = { id: `DEMO-${Date.now().toString(36).toUpperCase()}`, restaurantName: items[0].restaurantName, deliveryAddress: details.method === 'Delivery' ? deliveryAddress : '', customerName: details.customerName.trim(), method: details.method, deliveryInstruction: details.deliveryInstruction, deliveryNote: details.deliveryNote?.trim(), paymentMethod: details.paymentMethod, total, items: items.map(item => ({ ...item })), createdAt: new Date().toISOString(), status: 'Preparing' };
    setDemoOrders(current => [order, ...current].slice(0, 30)); setItems([]); return order;
  }, [items, deliveryAddress]);
  const value = useMemo<AppContextValue>(() => ({ items, addItem, setQuantity, clearCart: () => setItems([]), itemCount: items.reduce((sum, item) => sum + item.quantity, 0), subtotal: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0), selectedLocality, setSelectedLocality, deliveryAddress, setDeliveryAddress, stateReady, demoOrders, savedAddresses, activeAddressId, activeAddress, favoriteRestaurantIds, toggleFavorite, isFavorite, saveAddress, selectAddress, removeAddress, createDemoOrder, cancelDemoOrder }), [items, selectedLocality, deliveryAddress, setDeliveryAddress, stateReady, demoOrders, savedAddresses, activeAddressId, activeAddress, favoriteRestaurantIds, toggleFavorite, isFavorite, saveAddress, selectAddress, removeAddress, createDemoOrder, cancelDemoOrder, addItem]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useCart() { const value = useContext(AppContext); if (!value) throw new Error('useCart must be used inside CartProvider'); return value; }
