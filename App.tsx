import { StatusBar } from 'expo-status-bar';
import {
  Alert,
  PanResponder,
  Pressable,
  SafeAreaView,
  StatusBar as NativeStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useMemo, useRef, useState } from 'react';
import { WebView, WebViewNavigation } from 'react-native-webview';

// Enter URL to website containing scratchpad here.
const SCRATCHPAD_URL = '';
const EMPTY_SCRATCHPAD_HTML =
  '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1" /></head><body style="margin:0;background:#fff;"></body></html>';
const HANDLE_HEIGHT = 16;
const PANEL_HEIGHT = 68;
const GESTURE_HOTZONE_PADDING = 24;
const OPEN_THRESHOLD = 12;
const TAP_SLOP = 6;

const injectedJavaScript = `
  (function() {
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
    document.documentElement.style.backgroundColor = '#ffffff';
    document.body.style.backgroundColor = '#ffffff';
    document.body.style.overscrollBehavior = 'none';
  })();
  true;
`;

const clearSiteDataScript = `
  (function() {
    try { localStorage.clear(); } catch (error) {}
    try { sessionStorage.clear(); } catch (error) {}
    try {
      if (window.caches && window.caches.keys) {
        window.caches.keys().then(function(keys) {
          return Promise.all(keys.map(function(key) {
            return window.caches.delete(key);
          }));
        }).catch(function() {});
      }
    } catch (error) {}
    try {
      document.cookie.split(';').forEach(function(cookie) {
        var cookieName = cookie.split('=')[0].trim();
        if (!cookieName) {
          return;
        }
        var hostParts = location.hostname.split('.');
        var domains = [location.hostname];
        for (var i = 1; i < hostParts.length - 1; i += 1) {
          domains.push(hostParts.slice(i).join('.'));
        }
        domains.forEach(function(domain) {
          document.cookie = cookieName + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
          document.cookie = cookieName + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=' + domain;
          document.cookie = cookieName + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.' + domain;
        });
      });
    } catch (error) {}
    try {
      if (window.indexedDB && window.indexedDB.databases) {
        window.indexedDB.databases().then(function(databases) {
          databases.forEach(function(database) {
            if (database && database.name) {
              window.indexedDB.deleteDatabase(database.name);
            }
          });
        }).catch(function() {});
      }
    } catch (error) {}
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage('storage-cleared');
      }
    } catch (error) {}
  })();
  true;
`;

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const [drawerOpenAmount, setDrawerOpenAmount] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [webViewKey, setWebViewKey] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const topInset = NativeStatusBar.currentHeight ?? 0;
  const gestureBaseProgressRef = useRef(0);
  const isClearingRef = useRef(false);

  const setDrawerOpen = (nextOpen: boolean) => {
    setIsDrawerOpen(nextOpen);
    setDrawerOpenAmount(nextOpen ? PANEL_HEIGHT : 0);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx) && Math.abs(gestureState.dy) > 1,
        onMoveShouldSetPanResponderCapture: (_, gestureState) =>
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx) && Math.abs(gestureState.dy) > 1,
        onPanResponderGrant: () => {
          gestureBaseProgressRef.current = isDrawerOpen ? PANEL_HEIGHT : 0;
        },
        onPanResponderMove: (_, gestureState) => {
          const nextHeight = Math.max(
            0,
            Math.min(PANEL_HEIGHT, gestureBaseProgressRef.current + gestureState.dy),
          );
          setDrawerOpenAmount(nextHeight);
        },
        onPanResponderRelease: (_, gestureState) => {
          if (Math.abs(gestureState.dy) <= TAP_SLOP && Math.abs(gestureState.dx) <= TAP_SLOP) {
            setDrawerOpen(!isDrawerOpen);
            return;
          }

          const finalHeight = Math.max(
            0,
            Math.min(PANEL_HEIGHT, gestureBaseProgressRef.current + gestureState.dy),
          );
          setDrawerOpen(finalHeight >= OPEN_THRESHOLD);
        },
        onPanResponderTerminate: () => {
          setDrawerOpen(isDrawerOpen);
        },
      }),
    [isDrawerOpen],
  );

  const finishClear = () => {
    webViewRef.current?.clearCache(true);
    if (webViewRef.current?.clearHistory) {
      webViewRef.current.clearHistory();
    }
    if (webViewRef.current?.clearFormData) {
      webViewRef.current.clearFormData();
    }
    setWebViewKey((currentKey) => currentKey + 1);
    setDrawerOpen(false);
    isClearingRef.current = false;
    setIsClearing(false);
    Alert.alert('Storage cleared', 'Cookies and saved website data for this app have been reset.');
  };

  const handleClear = () => {
    if (isClearing) {
      return;
    }

    isClearingRef.current = true;
    setIsClearing(true);
    webViewRef.current?.injectJavaScript(clearSiteDataScript);

    setTimeout(() => {
      if (isClearingRef.current) {
        finishClear();
      }
    }, 700);
  };

  const handleReload = () => {
    webViewRef.current?.reload();
    setDrawerOpen(false);
  };

  const handleHome = () => {
    webViewRef.current?.stopLoading();
    if (SCRATCHPAD_URL) {
      webViewRef.current?.injectJavaScript(
        `window.location.replace(${JSON.stringify(SCRATCHPAD_URL)}); true;`,
      );
    } else {
      setWebViewKey((currentKey) => currentKey + 1);
    }
    setDrawerOpen(false);
  };

  const handleBack = () => {
    if (canGoBack) {
      webViewRef.current?.goBack();
    }
    setDrawerOpen(false);
  };

  const handleNavigationChange = (navState: WebViewNavigation) => {
    setCanGoBack(navState.canGoBack);
  };

  const handleWebViewMessage = (event: { nativeEvent: { data: string } }) => {
    if (event.nativeEvent.data === 'storage-cleared') {
      finishClear();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View
        {...panResponder.panHandlers}
        style={[
          styles.gestureSurface,
          {
            height:
              topInset +
              HANDLE_HEIGHT +
              (isDrawerOpen ? 8 : GESTURE_HOTZONE_PADDING),
          },
        ]}
      />
      <View style={[styles.topInset, { height: topInset }]} />
      <View style={[styles.drawer, { height: HANDLE_HEIGHT + drawerOpenAmount }]}>
        <View style={styles.handle}>
          <View style={styles.handleLines}>
            <View style={styles.handleLine} />
            <View style={styles.handleLine} />
          </View>
        </View>
        <View
          style={[
            styles.drawerContent,
            {
              opacity: drawerOpenAmount === 0 ? 0 : 1,
              transform: [{ translateY: drawerOpenAmount === 0 ? -8 : 0 }],
            },
          ]}
        >
          <View style={styles.drawerContentInner}>
            <View style={styles.actionRow}>
              <Pressable
                accessibilityRole="button"
                disabled={!canGoBack}
                onPress={handleBack}
                style={({ pressed }) => [
                  styles.actionButton,
                  !canGoBack ? styles.actionButtonDisabled : null,
                  pressed && canGoBack ? styles.actionButtonPressed : null,
                ]}
              >
                <Text style={styles.actionButtonText}>Back</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handleHome}
                style={({ pressed }) => [
                  styles.actionButton,
                  pressed ? styles.actionButtonPressed : null,
                ]}
              >
                <Text style={styles.actionButtonText}>Home</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handleReload}
                style={({ pressed }) => [
                  styles.actionButton,
                  pressed ? styles.actionButtonPressed : null,
                ]}
              >
                <Text style={styles.actionButtonText}>Reload</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isClearing}
                onPress={handleClear}
                style={({ pressed }) => [
                  styles.clearButton,
                  pressed && !isClearing ? styles.clearButtonPressed : null,
                  isClearing ? styles.clearButtonDisabled : null,
                ]}
              >
                <Text style={styles.clearButtonText}>{isClearing ? 'Clearing...' : 'Clear'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
      <WebView
        key={webViewKey}
        ref={webViewRef}
        source={SCRATCHPAD_URL ? { uri: SCRATCHPAD_URL } : { html: EMPTY_SCRATCHPAD_HTML }}
        style={styles.webview}
        originWhitelist={['*']}
        injectedJavaScript={injectedJavaScript}
        onNavigationStateChange={handleNavigationChange}
        onMessage={handleWebViewMessage}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        startInLoadingState
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures
        bounces={false}
        overScrollMode="never"
        pullToRefreshEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  topInset: {
    backgroundColor: '#000',
  },
  gestureSurface: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  drawer: {
    backgroundColor: '#050505',
    borderBottomColor: '#222',
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    zIndex: 5,
    elevation: 5,
  },
  handle: {
    height: HANDLE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0d0d0d',
    width: '100%',
  },
  handleLines: {
    gap: 2,
  },
  handleLine: {
    width: 26,
    height: 1,
    borderRadius: 999,
    backgroundColor: '#686868',
  },
  drawerContent: {
    height: PANEL_HEIGHT,
  },
  drawerContentInner: {
    height: PANEL_HEIGHT,
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#050505',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: '#1b1b1b',
    borderColor: '#343434',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  actionButtonPressed: {
    backgroundColor: '#272727',
  },
  actionButtonDisabled: {
    opacity: 0.4,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  clearButton: {
    flex: 1.1,
    borderRadius: 999,
    backgroundColor: '#2f1414',
    borderColor: '#6a2b2b',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  clearButtonPressed: {
    backgroundColor: '#272727',
  },
  clearButtonDisabled: {
    opacity: 0.6,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  webview: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
