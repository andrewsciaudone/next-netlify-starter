import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MAPBOX_TOKEN } from '../lib/config';
import { newSessionToken, retrievePlace, suggestPlaces, type Suggestion } from '../lib/mapbox/search';
import type { LatLng } from '../lib/types';
import { colors, radius, space, type } from '../theme/tokens';

export interface Place {
  name: string;
  location: LatLng;
  address?: string;
}

/** Search Box suggest/retrieve autocomplete. Debounced, one session token per search. */
export function PlaceSearch({
  placeholder,
  value,
  onSelect,
  proximity,
}: {
  placeholder: string;
  value: Place | null;
  onSelect: (p: Place | null) => void;
  proximity?: LatLng;
}) {
  const [query, setQuery] = useState(value?.name ?? '');
  const [results, setResults] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const session = useRef(newSessionToken());
  const editing = useRef(false);

  useEffect(() => {
    if (!editing.current || query.trim().length < 3 || !MAPBOX_TOKEN) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        setResults(await suggestPlaces(MAPBOX_TOKEN, query.trim(), session.current, proximity));
      } catch {
        setError('Search failed. Probably for the best.');
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [query, proximity]);

  const choose = async (s: Suggestion) => {
    editing.current = false;
    setQuery(s.name);
    setResults([]);
    try {
      const place = await retrievePlace(MAPBOX_TOKEN, s.id, session.current);
      onSelect({ ...place, name: s.name, address: place.address ?? s.subtitle });
    } catch {
      setError("Couldn't find that one. Suspicious.");
    }
    session.current = newSessionToken();
  };

  return (
    <View>
      <View style={styles.inputWrap}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.inkMuted}
          value={query}
          onChangeText={(t) => {
            editing.current = true;
            setQuery(t);
            if (value) onSelect(null);
          }}
          autoCorrect={false}
          returnKeyType="search"
        />
        {loading && <ActivityIndicator style={styles.spinner} color={colors.ink} />}
      </View>
      {value?.address ? <Text style={styles.address}>{value.address}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {results.length > 0 && (
        <View style={styles.results}>
          {results.map((r, i) => (
            <Pressable
              key={r.id}
              onPress={() => choose(r)}
              style={({ pressed }) => [styles.row, i > 0 && styles.rowBorder, pressed && { backgroundColor: colors.accentSoft }]}
            >
              <Text style={styles.rowTitle}>{r.name}</Text>
              {r.subtitle ? <Text style={styles.rowSub}>{r.subtitle}</Text> : null}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: { justifyContent: 'center' },
  input: {
    ...type.h2,
    borderWidth: 2.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    color: colors.ink,
  },
  spinner: { position: 'absolute', right: space.md },
  address: { ...type.small, color: colors.inkMuted, marginTop: space.xs, marginLeft: space.xs },
  error: { ...type.small, color: colors.accent, marginTop: space.xs },
  results: {
    marginTop: space.sm,
    borderWidth: 2.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: { paddingHorizontal: space.md, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#E5DED3' },
  rowTitle: { ...type.body, fontWeight: '700', color: colors.ink },
  rowSub: { ...type.small, color: colors.inkMuted },
});
