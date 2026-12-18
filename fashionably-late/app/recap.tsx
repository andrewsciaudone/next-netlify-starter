import * as Sharing from 'expo-sharing';
import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { RECAP_H, RECAP_W, RecapCard, type RecapCardRef } from '../components/RecapCard';
import { BigButton } from '../components/ui';
import { copy } from '../content/copy';
import { getActivePlan } from '../lib/planStore';
import { formatDuration } from '../lib/time';
import { colors, space, type } from '../theme/tokens';

export default function RecapScreen() {
  const active = getActivePlan();
  const cardRef = useRef<RecapCardRef>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { width, height } = useWindowDimensions();

  if (!active) return <Redirect href="/" />;
  const { plan, preset, eventName, destinationName } = active;
  const avoidedMin = Math.max(0, plan.minutesLate);

  // Preview scaled to fit the screen; the captured image is always 1080×1920.
  const scale = Math.min((width - space.lg * 2) / RECAP_W, (height * 0.62) / RECAP_H);

  const share = async () => {
    setError(null);
    setBusy(true);
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, width: 1080, height: 1920, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: copy.recap.share, UTI: 'public.png' });
      } else {
        await Share.share({
          message: `I avoided ${formatDuration(avoidedMin)} of ${preset.avoidedTarget}. #FashionablyLate`,
        });
      }
    } catch {
      setError("Couldn't render the image. The alibi stands regardless.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={{ width: RECAP_W * scale, height: RECAP_H * scale, alignSelf: 'center' }}>
        <View
          style={{
            width: RECAP_W,
            height: RECAP_H,
            transform: [{ scale }],
            transformOrigin: 'top left',
          }}
        >
          <RecapCard
            ref={cardRef}
            avoidedMin={avoidedMin}
            preset={preset}
            eventName={eventName}
            destinationName={destinationName}
            stopCategories={plan.stops.map((s) => s.poi.category)}
          />
        </View>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.buttons}>
        <BigButton title={busy ? copy.recap.saving : copy.recap.share} onPress={share} loading={busy} />
        <View style={{ height: space.md }} />
        <BigButton variant="ghost" title={copy.recap.back} onPress={() => router.dismissAll()} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: space.lg, paddingBottom: 60, backgroundColor: colors.bg },
  buttons: { marginTop: space.lg },
  error: { ...type.small, color: colors.accent, marginTop: space.md, textAlign: 'center' },
});
