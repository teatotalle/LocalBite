import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type WalletTransaction = { id: string; type: 'credit' | 'debit'; title: string; description: string; amount: number; createdAt: string; status: 'Completed' | 'Pending'; reference?: string };
type WalletValue = { balance: number; transactions: WalletTransaction[]; ready: boolean; addDemoFunds: (amount: number) => boolean; spendDemoFunds: (amount: number, reference?: string) => boolean; refundDemoFunds: (amount: number, reference: string) => boolean; canSpend: (amount: number) => boolean };
const STORAGE_KEY = '@localbite/demo-wallet-v1';
const INITIAL_BALANCE = 1250;
const SAMPLE_TRANSACTIONS: WalletTransaction[] = [
 { id: 'sample-credit-1', type: 'credit', title: 'Wallet welcome credit', description: 'Illustrative demo balance', amount: 1500, createdAt: '2026-12-03T10:30:00.000Z', status: 'Completed' },
 { id: 'sample-debit-1', type: 'debit', title: 'Restaurant order', description: 'Sample order · Spice Garden', amount: 250, createdAt: '2026-12-04T14:15:00.000Z', status: 'Completed', reference: 'DEMO-ORDER-1042' },
];
const WalletContext = createContext<WalletValue | null>(null);
export function WalletProvider({ children }: { children: React.ReactNode }) {
 const [balance,setBalance]=useState(INITIAL_BALANCE);
 const balanceRef=useRef(INITIAL_BALANCE);
 const [transactions,setTransactions]=useState<WalletTransaction[]>(SAMPLE_TRANSACTIONS);
 const [ready,setReady]=useState(false);
 useEffect(()=>{let mounted=true;const restore=async()=>{try{const raw=await AsyncStorage.getItem(STORAGE_KEY);if(raw){const saved=JSON.parse(raw) as {balance?:number;transactions?:WalletTransaction[]};if(mounted&&Number.isFinite(saved.balance)&&saved.balance!>=0&&Array.isArray(saved.transactions)){balanceRef.current=saved.balance!;setBalance(saved.balance!);setTransactions(saved.transactions.filter(t=>t&&typeof t.id==='string'&&(t.type==='credit'||t.type==='debit')&&Number.isFinite(t.amount)&&t.amount>=0));}}}catch{/* Start with illustrative demo data if cache is unavailable. */}finally{if(mounted)setReady(true);}};void restore();return()=>{mounted=false;};},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(STORAGE_KEY,JSON.stringify({balance,transactions})).catch(()=>{});},[balance,transactions,ready]);
 const addDemoFunds=useCallback((amount:number)=>{if(!Number.isFinite(amount)||amount<=0||amount>10000)return false;const entry:WalletTransaction={id:'DEMO-TOPUP-'+Date.now().toString(36),type:'credit',title:'Demo wallet top-up',description:'Simulated top-up · No payment collected',amount,createdAt:new Date().toISOString(),status:'Completed'};balanceRef.current+=amount;setBalance(balanceRef.current);setTransactions(current=>[entry,...current].slice(0,50));return true;},[]);
 const canSpend=useCallback((amount:number)=>Number.isFinite(amount)&&amount>0&&balanceRef.current>=amount,[]);
 const spendDemoFunds=useCallback((amount:number,reference?:string)=>{if(!Number.isFinite(amount)||amount<=0||balanceRef.current<amount)return false;const entry:WalletTransaction={id:'DEMO-PAY-'+Date.now().toString(36),type:'debit',title:'Wallet order payment',description:'Simulated LocalBite checkout payment',amount,createdAt:new Date().toISOString(),status:'Completed',reference};balanceRef.current-=amount;setBalance(balanceRef.current);setTransactions(current=>[entry,...current].slice(0,50));return true;},[]);
 const refundDemoFunds=useCallback((amount:number,reference:string)=>{if(!Number.isFinite(amount)||amount<=0||!reference||transactions.some(t=>t.type==='credit'&&t.reference===reference&&t.title==='Order cancellation refund'))return false;const entry:WalletTransaction={id:'DEMO-REFUND-'+Date.now().toString(36),type:'credit',title:'Order cancellation refund',description:'Simulated wallet refund for cancelled order',amount,createdAt:new Date().toISOString(),status:'Completed',reference};balanceRef.current+=amount;setBalance(balanceRef.current);setTransactions(current=>[entry,...current].slice(0,50));return true;},[transactions]);
 const value=useMemo(()=>({balance,transactions,ready,addDemoFunds,spendDemoFunds,refundDemoFunds,canSpend}),[balance,transactions,ready,addDemoFunds,spendDemoFunds,refundDemoFunds,canSpend]);
 return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}
export function useWallet(){const value=useContext(WalletContext);if(!value)throw new Error('useWallet must be used inside WalletProvider');return value;}
