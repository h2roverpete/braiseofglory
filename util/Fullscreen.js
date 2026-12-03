import {createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import './Fullscreen.css';

/**
 * API for full screen context
 *
 * @typedef FullscreenApi
 *
 * @property {Boolean} isFullscreen
 * @property {function():void} requestFullscreen
 * @property {function():void} exitFullscreen
 */

export const FullscreenContext = createContext(/** @type {FullscreenApi} */{});

/**
 * Class for making content that can fill the screen.
 *
 * On desktop browsers that support fullscreen for any element, the native fullscreen will be used.
 * A CSS based "pseudo-fullscreen" is used on mobile browsers that don't support the fullscreen browser API.
 *
 * This component creates a portal host <div> element that is able to move to fullscreen display
 * and back into the layout, regardless of the browser.
 *
 * Create your portal node as a child of <Fullscreen> after the onPortalHost callback is called.
 * Child components can useFullscreenContext() to access fullscreen state and switching functions.
 *
 * @example
 *
 * function MyFullscreenComponent({...}) {
 *  ...
 *  const [portalHost, setPortalHost] = useState(null);
 *  const [fullscreenApi, setFullscreenApi] = useState(null);
 *  return <Fullscreen onPortalHost={setPortalHost} onApi={setFullscreenApi} className={'MyFullscreenWrapperClass'}>
 *     {portalHost && createPortal(<>
 *       ... component implementation, use fullscreenApi as needed ...
 *     </>, portalHost)}
 *  </Fullscreen>
 * }
 *
 * Properties & event handlers of the portal host <div> element returned by onPortalHost().
 *
 * @param {String} [className] Class name for the portal host <div>.
 * @param {String} [fullscreenClassName]  Class name added to host <div> when fullscreen, for fine-tuning.
 * @param {Partial<CSSProperties>} [style]  Style to apply to the portal host <div>.
 * @param {function(MouseEvent):void} [onMouseOver] Mouse event handler for the portal host <div>
 * @param {function(MouseEvent):void} [onMouseLeave] Mouse event handler for the portal host <div>
 *
 * Portal host <div> element
 *
 * @param {Dispatch<SetStateAction<HTMLDivElement>>} onPortalHost Pass in a state setter to receive the second param to createPortal().
 * @param {RefObject<HTMLDivElement>} [ref] Reference to the portal host <div> element
 *
 * Other params
 *
 * @param {Dispatch<SetStateAction<FullscreenApi>>} [onApi] Pass in a state setter to receive the fullscreen API (same as the context provided by useFullscreenContext())
 * @param {function(Boolean):void} [onFullscreenChange] Receive callbacks when fullscreen state changes.
 * @param {ReactNode} children  Child elements, should only contain the element created by createPortal()
 *
 * @returns {JSX.Element}
 * @constructor
 */
export default function Fullscreen(
  {
    ref,
    className,
    style,
    children,
    onPortalHost,
    onApi,
    onFullscreenChange,
    fullscreenClassName = 'Fullscreen',
    onMouseLeave,
    onMouseOver,
  }
) {

  const [isFullscreen, setFullscreen] = useState(false);
  const containerRef = useRef(null);

  // portal wrapper
  const [portalHost] = useState(() => {
    const element = document.createElement('div')
    if (className) {
      className.split(' ').forEach((name) => {
        element.classList.add(name)
      });
    }
    if (style) {
      Object.assign(element.style, style);
    }
    if (ref) {
      ref.current = element;
    }
    element.onmouseover = onMouseOver;
    element.onmouseleave = onMouseLeave;
    return element;
  });

  useEffect(() => {
    // update portal host when set
    onPortalHost?.(portalHost);
  }, [portalHost, onPortalHost]);

  useLayoutEffect(() => {
    // manage fullscreen mode
    if (document.fullscreenEnabled) {
      if (containerRef.current && portalHost.parentNode !== containerRef.current) {
        // only set initial parent, native fullscreen handles the rest
        containerRef.current?.appendChild(portalHost);
      }
    } else {
      // no native fullscreen, so re-parent gallery portal each time fullscreen state changes
      const targetContainer = isFullscreen ? document.querySelector('.Site') : containerRef.current;
      targetContainer?.appendChild(portalHost);
      return () => {
        // cleanup on unmount
        if (portalHost.parentNode) {
          portalHost.parentNode.removeChild(portalHost);
        }
      };
    }
  }, [containerRef, isFullscreen, portalHost]);

  const requestFullscreen = useCallback(async () => {
    if (document.fullscreenEnabled) {
      await portalHost.requestFullscreen();
      // let event listener handle fullscreen flag
    } else {
      if (fullscreenClassName) {
        portalHost.classList.add(fullscreenClassName);
      }
      document.body.appendChild(portalHost);
      setFullscreen(true);
      onFullscreenChange?.(true);
    }
  }, [portalHost, setFullscreen, onFullscreenChange]);

  const exitFullscreen = useCallback(async () => {
    if (document.fullscreenEnabled) {
      await document.exitFullscreen();
      // let event listener handle fullscreen flag
    } else {
      if (fullscreenClassName) {
        portalHost.classList.remove(fullscreenClassName);
      }
      containerRef.current.appendChild(portalHost);
      setFullscreen(false);
      onFullscreenChange?.(false);
    }
  }, [portalHost, setFullscreen, onFullscreenChange]);

  const fullscreenContext = useMemo(() => {
    return {
      isFullscreen: isFullscreen,
      requestFullscreen: requestFullscreen,
      exitFullscreen: exitFullscreen,
    }
  }, [isFullscreen, requestFullscreen, exitFullscreen]);

  const handleFullscreenChange = useCallback(() => {
    // respond to a native fullscreen change event
    setFullscreen(document.fullscreenElement !== null);
    onFullscreenChange?.(document.fullscreenElement !== null);
  }, [setFullscreen, onFullscreenChange]);

  useEffect(() => {
    if (document.fullscreenEnabled) {
      // when fullscreen is supported, keep flag in sync with actual state
      document.addEventListener('fullscreenchange', handleFullscreenChange);
      return () => {
        document.removeEventListener('fullscreenchange', handleFullscreenChange);
      }
    }
  }, [handleFullscreenChange]);

  useEffect(() => {
    // refresh the api when fullscreen mode changes
    if (portalHost && onApi) {
      onApi(fullscreenContext);
    }
  }, [fullscreenContext, onApi, isFullscreen, portalHost]);

  return <FullscreenContext value={fullscreenContext}>
    <div ref={containerRef}/>
    {children}
  </FullscreenContext>;
}

/**
 * Utilities for fullscreen content.
 * @returns {FullscreenApi}}
 */
export function useFullscreenContext() {
  return useContext(FullscreenContext)
}