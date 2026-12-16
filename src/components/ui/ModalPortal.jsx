import { createPortal } from 'react-dom';
import { createContext, useContext, useLayoutEffect, useRef, useId } from 'react';

const openLayers = [];
const ModalDepth = createContext(0);
let backgroundWasInert = false;

function updateLayers() {
  const topLayer = openLayers.reduce((top, layer) => !top || layer.depth >= top.depth ? layer : top, null);
  openLayers.forEach(layer => { layer.node.inert = layer !== topLayer; });
}

// Render overlays outside page spacing, scroll containers and stacking contexts.
export default function ModalPortal({ children, onClose }) {
  const layerRef = useRef(null);
  const openerRef=useRef(typeof document==='undefined'?null:document.activeElement);
  const titleId=useId();
  const depth = useContext(ModalDepth);
  useLayoutEffect(() => {
    const layer = layerRef.current;
    const opener=openerRef.current;
    const dialog=layer.querySelector('.fixed.inset-0 > div');
    if(dialog){dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');const heading=dialog.querySelector('h2,h3');if(heading){heading.id=heading.id||titleId;dialog.setAttribute('aria-labelledby',heading.id);}}
    const background = document.getElementById('root');
    if (!openLayers.length) {
      document.documentElement.classList.add('modal-open');
      backgroundWasInert = background?.inert || false;
      if (background) background.inert = true;
    }
    const entry = { node: layer, depth };
    openLayers.push(entry);
    updateLayers();
    return () => {
      const index = openLayers.indexOf(entry);
      if (index !== -1) openLayers.splice(index, 1);
      layer.inert = false;
      updateLayers();
      if (!openLayers.length) {
        document.documentElement.classList.remove('modal-open');
        if (background) background.inert = backgroundWasInert;
      }
      requestAnimationFrame(()=>{if(opener?.isConnected&&!opener.closest('[inert]'))opener.focus({preventScroll:true});});
    };
  }, [depth,titleId]);

  const layer = <div ref={layerRef} data-modal-layer="" className="modal-layer" onClickCapture={event => {
    // A nested portal is a different layer, even though React bubbles its events here.
    if (event.target.closest('[data-modal-layer]') !== layerRef.current) return;
    if (event.target.matches('.fixed.inset-0') && onClose) {
      event.stopPropagation();
      if(layerRef.current.querySelector('[aria-busy="true"]'))return;
      onClose();
    }
  }}>{children}</div>;
  return typeof document === 'undefined' ? children : createPortal(<ModalDepth.Provider value={depth + 1}>{layer}</ModalDepth.Provider>, document.body);
}
