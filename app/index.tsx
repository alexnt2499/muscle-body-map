import * as Haptics from "expo-haptics";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeInDown,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  MUSCLE_GROUP_NAMES,
  MuscleBodyMap,
  MuscleGroupColors,
  MuscleGroupName,
} from "@/components/MuscleBodyMap";

const PRESET_COLORS = [
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#3B82F6",
  "#8B5CF6",
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
  const [selectedMuscles, setSelectedMuscles] = useState<
    Record<string, string>
  >({});
  const [colorIndex, setColorIndex] = useState(0);
  const mapScale = useSharedValue(1);

  const handlePressMuscle = useCallback(
    (muscle: MuscleGroupName) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      mapScale.value = withSequence(
        withTiming(0.96, { duration: 80 }),
        withSpring(1, { damping: 10, stiffness: 260 }),
      );

      setSelectedMuscles((prev) => {
        if (prev[muscle]) {
          const next = { ...prev };
          delete next[muscle];
          return next;
        }
        return { ...prev, [muscle]: PRESET_COLORS[colorIndex] };
      });
    },
    [colorIndex],
  );

  const clearAll = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    mapScale.value = withSequence(
      withTiming(0.94, { duration: 100 }),
      withSpring(1, { damping: 8, stiffness: 200 }),
    );
    setSelectedMuscles({});
  }, []);

  const mapAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: mapScale.value }],
  }));

  const muscleColors: MuscleGroupColors = { ...selectedMuscles };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Muscle Body Map</Text>
      <Text style={styles.subtitle}>Tap muscles to toggle highlight</Text>

      <Animated.View style={[styles.mapContainer]}>
        <MuscleBodyMap
          colors={muscleColors}
          defaultColor="#E5E7EB"
          outlineColor="#9CA3AF"
          width={280}
          onPressMuscle={handlePressMuscle}
        />
      </Animated.View>

      <View style={styles.colorPicker}>
        {PRESET_COLORS.map((color, i) => (
          <Pressable
            key={color}
            onPress={() => {
              setColorIndex(i);
              Haptics.selectionAsync();
            }}
            style={[
              styles.colorDot,
              { backgroundColor: color },
              i === colorIndex && styles.colorDotActive,
            ]}
          />
        ))}
        <Pressable onPress={clearAll} style={styles.clearBtn}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>
        Active ({Object.keys(selectedMuscles).length})
      </Text>
      <Animated.View style={styles.tags} layout={LinearTransition.springify()}>
        {Object.entries(selectedMuscles).map(([muscle, color]) => (
          <Animated.View
            key={muscle}
            entering={FadeInDown.duration(250).springify()}
            exiting={FadeOut.duration(150)}
            layout={LinearTransition.springify()}
          >
            <Pressable
              onPress={() => handlePressMuscle(muscle as MuscleGroupName)}
              style={[
                styles.tag,
                { borderColor: color, backgroundColor: color + "18" },
              ]}
            >
              <View style={[styles.tagDot, { backgroundColor: color }]} />
              <Text style={[styles.tagText, { color }]}>{muscle}</Text>
            </Pressable>
          </Animated.View>
        ))}
        {Object.keys(selectedMuscles).length === 0 && (
          <Animated.Text
            entering={FadeInDown.duration(300)}
            exiting={FadeOut.duration(150)}
            style={styles.emptyText}
          >
            Tap on the body to select muscles
          </Animated.Text>
        )}
      </Animated.View>

      <Text style={styles.sectionTitle}>All muscle groups</Text>
      <View style={styles.tags}>
        {MUSCLE_GROUP_NAMES.map((name) => {
          const isActive = !!selectedMuscles[name];
          return (
            <AnimatedPressable
              key={name}
              onPress={() => handlePressMuscle(name)}
              layout={LinearTransition.springify()}
              style={[
                styles.tag,
                isActive
                  ? {
                      borderColor: selectedMuscles[name],
                      backgroundColor: selectedMuscles[name] + "20",
                    }
                  : { borderColor: "#374151" },
              ]}
            >
              <Text
                style={[
                  styles.tagText,
                  isActive && { color: selectedMuscles[name] },
                ]}
              >
                {name}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111827" },
  content: { padding: 20, paddingBottom: 80, alignItems: "center" },
  title: { fontSize: 26, fontWeight: "700", color: "#F9FAFB", marginTop: 60 },
  subtitle: { fontSize: 14, color: "#6B7280", marginTop: 4, marginBottom: 20 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#9CA3AF",
    marginTop: 28,
    marginBottom: 10,
    alignSelf: "flex-start",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  colorPicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 24,
  },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2.5,
    borderColor: "transparent",
  },
  colorDotActive: {
    borderColor: "#F9FAFB",
    transform: [{ scale: 1.15 }],
  },
  clearBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: "#374151",
    marginLeft: 4,
  },
  clearText: { color: "#D1D5DB", fontSize: 13, fontWeight: "600" },
  mapContainer: {
    backgroundColor: "#1F2937",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#374151",
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignSelf: "stretch",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  tagDot: { width: 8, height: 8, borderRadius: 4 },
  tagText: { fontSize: 12, color: "#9CA3AF", fontWeight: "500" },
  emptyText: { fontSize: 13, color: "#4B5563", fontStyle: "italic" },
});
