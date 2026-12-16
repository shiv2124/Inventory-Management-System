import { createContext, useContext, useEffect, useState } from 'react';
import { onSnapshot } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { createSparkGateway } from '../services/sparkGateway';
import { watchStockInputs } from '../services/liveInventory';
import { useAuth } from './AuthContext';
import { tenantCollection } from '../services/tenantFirestore';

const Context = createContext(null);
const invoke = createSparkGateway(db,()=>auth.currentUser?.uid);
export async function inventoryAction(values) {
  try {
    const result=await invoke(values);
    return result;
  }
  catch (error) {
    // Keep application permission messages specific (for example, which role
    // permission is missing). Firestore's generic denial still gets a useful
    // explanation without masking other actionable errors.
    const message = error.code === 'permission-denied' && error.message === 'Missing or insufficient permissions.'
      ? 'Firestore denied this operation. Check the role permissions and published rules.'
      : error.message || 'Inventory operation failed.';
    throw new Error(message, { cause: error });
  }
}
export const usePricing = () => useContext(Context);
export function PricingProvider({ children }) {
  const { currentUser, ownPermKey, can } = useAuth();
  const [state, setState] = useState({ key:'', policies:{}, prices:{}, requests:[], stockInputs:null, batchLabels:{}, error:'' });
  const key = `${currentUser?.uid || currentUser?.id || ''}:${ownPermKey}`;
  useEffect(() => {
    if (!currentUser) return;
    const next={key,policies:{},prices:{},requests:[],stockInputs:null,batchLabels:{},error:''}, subscriptions=[];
    const listen=(name,field,map=false)=>subscriptions.push(onSnapshot(tenantCollection(db,name),snapshot=>{
      const values=snapshot.docs.map(doc=>({...doc.data(),id:doc.id}));
      next[field]=map?Object.fromEntries(values.map(v=>[v.id,v])):values;
      setState({...next});
    },error=>{next.error=`Pricing data could not load: ${error.message}`;setState({...next});}));
    if (can('margin_view') || can('margin_manage')) listen('margin_policies','policies',true);
    if (can('selling_price_view')) listen('retail_prices','prices',true);
    if (can('mrp_view') && ['pricing_view','stock_view','pricing_approve','margin_manage','margin_view','pos_billing'].some(can)) listen('batch_labels','batchLabels',true);
    if (can('margin_view') || can('margin_exceptions') || can('pricing_view') || can('stock_view') || can('pos_billing') || can('pricing_approve') || can('margin_manage')) {
      subscriptions.push(watchStockInputs(
        (name, update, fail) => onSnapshot(tenantCollection(db,name), snapshot => update(snapshot.docs.map(doc=>({...doc.data(),id:doc.id}))), fail),
        stockInputs => { next.stockInputs=stockInputs;setState({...next}); },
        error => { next.error=`Stock data could not load: ${error.message}`;setState({...next}); },
      ));
    }
    return () => subscriptions.forEach(unsubscribe=>unsubscribe());
  },[key]); // Replace subscriptions when the account or role permissions change.
  return <Context.Provider value={{...(state.key===key?state:{policies:{},prices:{},requests:[],stockInputs:null,batchLabels:{},error:''}),perform:inventoryAction}}>{children}</Context.Provider>;
}
