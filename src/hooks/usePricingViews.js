import {useMemo} from 'react';
import {useData} from '../context/DataContext';
import {useAuth} from '../context/AuthContext';
import {usePricing} from '../context/PricingContext';
import {buildPricingView} from '../services/pricingView';

export default function usePricingViews() {
  const {products,categories,stockCostOrders,goodsReceipts}=useData();
  const {can}=useAuth();
  const {stockInputs,batchLabels,prices,policies}=usePricing();
  return useMemo(()=>products.map(product=>({product,view:buildPricingView(product,categories,stockInputs,batchLabels,stockCostOrders,prices,policies,can,goodsReceipts)})),[products,categories,stockInputs,batchLabels,stockCostOrders,prices,policies,goodsReceipts,can]);
}
