import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { MAPBOX_TOKEN } from '../lib/config';
import { staticMapUrl } from '../lib/mapbox/staticMap';
import type { LatLng } from '../lib/types';
import { card, colors, space, type } from '../theme/tokens';

export function RouteMap({
  route,
  origin,
  destination,
  stops,
}: {
  route: LatLng[];
  origin: LatLng;
  destination: LatLng;
  stops: LatLng[];
}) {
  const [width, setWidth] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const height = Math.round(width * 0.75);

  return (
    <View style={[styles.frame, { height: height || 240 }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && !failed && (
        <Image
          source={{
            uri: staticMapUrl({
              token: MAPBOX_TOKEN,
              route,
              origin,
              destination,
              stops,
              width,
              height,
              accentHex: colors.accent.replace('#', ''),
            }),
          }}
          style={StyleSheet.absoluteFill}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          accessibilityLabel="Map of your extremely reasonable route"
        />
      )}
      {!loaded && !failed && <ActivityIndicator color={colors.ink} />}
      {failed && <Text style={styles.failed}>Map didn't load. The route is still real. Allegedly.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { ...card, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEE8DE' },
  failed: { ...type.small, color: colors.inkMuted, padding: space.md, textAlign: 'center' },
});
