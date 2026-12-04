import {useEffect,useState} from 'react';
// The server value is used during SSR; switch to the client value after hydration.
export function useClientOnlyValue<S,C>(server:S,client:C):S|C{
 const [value,setValue]=useState<S|C>(server);
 useEffect(()=>{
  // eslint-disable-next-line react-hooks/set-state-in-effect
  setValue(client);
 },[client]);
 return value;
}