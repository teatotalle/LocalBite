import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { isWithinKanyakumariDistrict, OUTSIDE_SERVICE_AREA_MESSAGE, OUTSIDE_SERVICE_AREA_TITLE } from '../src/lib/serviceArea';

// Keep platform-specific map libraries isolated: native maps must never execute in the web bundle.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const NativeMaps = Platform.OS === 'web' ? null : require('react-native-maps');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const WebMaps = Platform.OS === 'web' ? require('react-leaflet') : null;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Leaflet = Platform.OS === 'web' ? require('leaflet') : null;

type Point = { latitude: number; longitude: number };
type Region = Point & { latitudeDelta: number; longitudeDelta: number };

function WebMapClick({ onPick }: { onPick: (point: Point) => void }) {
  const useMapEvents = WebMaps.useMapEvents;
  useMapEvents({ click: (event: any) => onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng }) });
  return null;
}

function WebMapRecenter({ point }: { point: Point }) {
  const map = WebMaps.useMap();
  useEffect(() => { map.flyTo([point.latitude, point.longitude], 16, { duration: 0.6 }); }, [point.latitude, point.longitude, map]);
  return null;
}

export default function AddressMapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ returnTo?: string; id?: string }>();
  const mapRef = useRef<any>(null);
  const [region, setRegion] = useState<Region>({ latitude: 8.303, longitude: 77.22, latitudeDelta: 0.12, longitudeDelta: 0.12 });
  const [coords, setCoords] = useState<Point>({ latitude: 8.303, longitude: 77.22 });
  const [query, setQuery] = useState('');
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outsideArea, setOutsideArea] = useState(false);
  const [showAreaModal, setShowAreaModal] = useState(false);

  const pin = useMemo(() => Platform.OS === 'web' ? Leaflet.divIcon({
    className: 'localfood-pin-wrap',
    html: '<div style="width:28px;height:28px;background:#2675D8;border:4px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px #0005"></div>',
    iconSize: [28, 28], iconAnchor: [14, 28],
  }) : undefined, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  const reverse = async (point: Point) => {
    if (Platform.OS === 'web') {
      const response = await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + point.latitude + '&lon=' + point.longitude, { headers: { 'Accept-Language': 'en' } });
      if (!response.ok) throw new Error('Address lookup failed');
      const result = await response.json();
      return String(result.display_name || point.latitude.toFixed(5) + ', ' + point.longitude.toFixed(5));
    }
    const places = await Location.reverseGeocodeAsync(point);
    const place = places[0];
    return place ? [place.name, place.street, place.district, place.city, place.region, place.postalCode].filter(Boolean).join(', ') : point.latitude.toFixed(5) + ', ' + point.longitude.toFixed(5);
  };

  const applyPoint = async (point: Point, knownAddress?: string) => {
    setCoords(point);
    setRegion(current => ({ ...current, ...point }));
    if (Platform.OS !== 'web') mapRef.current?.animateToRegion({ ...point, latitudeDelta: 0.012, longitudeDelta: 0.012 }, 500);
    if (!isWithinKanyakumariDistrict(point.latitude, point.longitude)) {
      setAddress('');
      setOutsideArea(true);
      setError('This point is outside the LocalBite delivery area.');
      setShowAreaModal(true);
      return;
    }
    setOutsideArea(false);
    setShowAreaModal(false);
    setError('');
    try { setAddress(knownAddress || await reverse(point)); }
    catch {
      setAddress(point.latitude.toFixed(5) + ', ' + point.longitude.toFixed(5));
      setError('We could not find the full street address. You can add details manually.');
    }
  };

  const findCurrent = async () => {
    setBusy(true);
    setError('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') throw new Error('Location permission was not granted. Search for your building or area instead.');
      const result = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      await applyPoint({ latitude: result.coords.latitude, longitude: result.coords.longitude });
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not get your current location.'); }
    finally { setBusy(false); }
  };

  const search = async () => {
    if (!query.trim()) return;
    setBusy(true);
    setError('');
    try {
      const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&q=' + encodeURIComponent(query.trim());
      const response = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      if (!response.ok) throw new Error('Address search is temporarily unavailable. Try again shortly.');
      const list = await response.json();
      if (!list.length) throw new Error('No matching address found. Try a building, street or nearby landmark.');
      const item = list[0];
      const point = { latitude: Number(item.lat), longitude: Number(item.lon) };
      await applyPoint(point, String(item.display_name));
    } catch (e) { setError(e instanceof Error ? e.message : 'Address search failed.'); }
    finally { setBusy(false); }
  };

  const confirm = () => {
    if (!isWithinKanyakumariDistrict(coords.latitude, coords.longitude) || outsideArea) {
      setShowAreaModal(true);
      return;
    }
    if (!address.trim()) { setError('Search for an address or select a point on the map first.'); return; }
    router.push({ pathname: '/address-details', params: {
      address, lat: String(coords.latitude), lon: String(coords.longitude),
      ...(params.returnTo ? { returnTo: params.returnTo } : {}), ...(params.id ? { id: params.id } : {}),
    } });
  };

  const web = Platform.OS === 'web';
  return <View style={s.page}>
    <StatusBar style="dark" />
    <View style={s.top}>
      <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/locality')} style={s.backButton}><Text style={s.back}>‹</Text></TouchableOpacity>
      <TextInput value={query} onChangeText={setQuery} onSubmitEditing={search} returnKeyType="search" placeholder="Search for your building, street or area..." placeholderTextColor="#858B94" style={s.search} />
      <TouchableOpacity onPress={search} style={s.searchButton} disabled={busy}><Text style={s.searchAction}>Search</Text></TouchableOpacity>
    </View>
    {web ? <View style={s.map}><WebMaps.MapContainer center={[coords.latitude, coords.longitude]} zoom={13} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
      <WebMaps.TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <WebMapClick onPick={applyPoint} /><WebMapRecenter point={coords} />
      <WebMaps.Marker position={[coords.latitude, coords.longitude]} icon={pin} />
    </WebMaps.MapContainer></View> : <View style={s.map}>
      <NativeMaps.default ref={mapRef} style={StyleSheet.absoluteFill} initialRegion={region} onPress={(event: any) => applyPoint({ latitude: event.nativeEvent.coordinate.latitude, longitude: event.nativeEvent.coordinate.longitude })}>
        <NativeMaps.Marker coordinate={coords} draggable onDragEnd={(event: any) => applyPoint({ latitude: event.nativeEvent.coordinate.latitude, longitude: event.nativeEvent.coordinate.longitude })} />
      </NativeMaps.default>
      <View pointerEvents="none" style={s.mapHint}><Text style={s.mapHintText}>Move the pin or tap the map to set your delivery point</Text></View>
    </View>}
    <TouchableOpacity style={s.current} onPress={findCurrent} disabled={busy}>{busy ? <ActivityIndicator color="#17191F" /> : <Text style={s.currentText}>◎  Use my current location</Text>}</TouchableOpacity>
    <View style={s.bottom}>
      <Text style={s.bottomTitle}>{outsideArea ? 'Outside delivery area' : address ? 'Location found' : 'Choose your delivery location'}</Text>
      <Text style={s.bottomSub}>{outsideArea ? 'Choose an address inside Kanyakumari district to continue.' : address || 'Tap the map, search for an area, or use your current location.'}</Text>
      {!!error && !outsideArea && <Text style={s.error}>{error}</Text>}
      <TouchableOpacity style={[s.confirm, outsideArea && s.confirmDisabled]} onPress={confirm}><Text style={s.confirmText}>Confirm this location</Text></TouchableOpacity>
    </View>
    <Modal visible={showAreaModal} transparent animationType="fade" onRequestClose={() => setShowAreaModal(false)}>
      <View style={s.modalShade}><View style={s.modalCard}>
        <Text style={s.modalIcon}>⌖</Text><Text style={s.modalTitle}>{OUTSIDE_SERVICE_AREA_TITLE}</Text>
        <Text style={s.modalMessage}>{OUTSIDE_SERVICE_AREA_MESSAGE}</Text>
        <TouchableOpacity style={s.modalButton} onPress={() => setShowAreaModal(false)}><Text style={s.modalButtonText}>Choose another location</Text></TouchableOpacity>
      </View></View>
    </Modal>
  </View>;
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F4F1E8' },
  top: { position: 'absolute', top: 12, left: 14, right: 14, zIndex: 1000, backgroundColor: '#FFFFFF', borderRadius: 15, paddingHorizontal: 10, minHeight: 58, flexDirection: 'row', alignItems: 'center', elevation: 5 },
  backButton: { paddingHorizontal: 8 }, back: { fontSize: 29, color: '#17191F' }, search: { flex: 1, minWidth: 0, color: '#252A33', fontSize: 13 },
  searchButton: { paddingHorizontal: 13, paddingVertical: 10, backgroundColor: '#EEF3FA', borderRadius: 10 }, searchAction: { fontSize: 11, color: '#2675D8', fontWeight: '900' },
  map: { flex: 1 }, mapHint: { position: 'absolute', top: 92, alignSelf: 'center', backgroundColor: '#FFFFFF', padding: 10, borderRadius: 12 }, mapHintText: { fontSize: 10, color: '#252A33' },
  current: { position: 'absolute', bottom: 180, alignSelf: 'center', backgroundColor: '#FFFFFF', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 14, elevation: 5 }, currentText: { fontSize: 12, color: '#17191F', fontWeight: '900' },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, elevation: 8 },
  bottomTitle: { fontSize: 14, color: '#17191F', fontWeight: '900' }, bottomSub: { fontSize: 11, color: '#66707D', lineHeight: 17, marginTop: 5 }, error: { fontSize: 10, color: '#D63B54', marginTop: 7 },
  confirm: { backgroundColor: '#2675D8', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 13 }, confirmDisabled: { backgroundColor: '#9AA5B3' }, confirmText: { fontSize: 14, color: '#FFFFFF', fontWeight: '900' },
  modalShade: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', alignItems: 'center', padding: 24 }, modalCard: { width: '100%', maxWidth: 370, backgroundColor: '#FFFFFF', borderRadius: 22, padding: 24, alignItems: 'center' },
  modalIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#FFF1E8', color: '#D65A32', fontSize: 28, textAlign: 'center', textAlignVertical: 'center', overflow: 'hidden', fontWeight: '900' },
  modalTitle: { fontSize: 19, color: '#17191F', fontWeight: '900', marginTop: 14, textAlign: 'center' }, modalMessage: { fontSize: 12, color: '#66707D', textAlign: 'center', lineHeight: 19, marginTop: 8 },
  modalButton: { alignSelf: 'stretch', backgroundColor: '#2675D8', borderRadius: 13, padding: 15, alignItems: 'center', marginTop: 20 }, modalButtonText: { fontSize: 12, color: '#FFFFFF', fontWeight: '900' },
});
