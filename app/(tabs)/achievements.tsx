import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  SafeAreaView, 
  ScrollView,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import { GlassCard } from '@/components/GlassCard';
import { useSessionStore } from '@/store/useSessionStore';
import { checkAchievements } from '@/lib/metrics';
import { Trophy } from 'lucide-react-native';

const ALL_ACHIEVEMENTS = [
  { id: 'speed_demon', title: 'Speed Demon', description: 'Fastest drink under 10s', emoji: '⚡' },
  { id: 'iron_liver', title: 'Iron Liver', description: '10+ drinks in one session', emoji: '🫁' },
  { id: 'balanced_drinker', title: 'Balanced Drinker', description: 'Stability above 50% with 5+ drinks', emoji: '⚖️' },
  { id: 'buzz_master', title: 'Buzz Master', description: 'Reach 100+ Buzz Points', emoji: '🔥' },
  { id: 'party_starter', title: 'Party Starter', description: '3 quick drinks in a row', emoji: '🎉' },
  { id: 'hydration_hero', title: 'Hydration Hero', description: '5+ washroom trips', emoji: '💧' },
];

export default function AchievementsScreen() {
  const { completedSessions } = useSessionStore();

  // Collect all unique unlocked achievement IDs
  const unlockedIds = new Set<string>();
  completedSessions.forEach(s => {
    s.achievements
      .filter(a => a.unlocked)
      .forEach(a => unlockedIds.add(a.id));
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Trophy size={28} color={Colors.dark.accent} />
          <Text style={styles.title}>Achievements</Text>
        </View>
        <Text style={styles.subtitle}>
          {unlockedIds.size} / {ALL_ACHIEVEMENTS.length} unlocked
        </Text>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(unlockedIds.size / ALL_ACHIEVEMENTS.length) * 100}%` }]} />
        </View>

        {ALL_ACHIEVEMENTS.map((achievement) => {
          const isUnlocked = unlockedIds.has(achievement.id);
          return (
            <GlassCard 
              key={achievement.id} 
              style={[styles.achievementCard, !isUnlocked ? styles.lockedCard : undefined]}
            >
              <View style={styles.achievementRow}>
                <View style={[styles.emojiWrap, isUnlocked ? styles.emojiUnlocked : styles.emojiLocked]}>
                  <Text style={styles.emoji}>{isUnlocked ? achievement.emoji : '🔒'}</Text>
                </View>
                <View style={styles.achievementInfo}>
                  <Text style={[styles.achievementTitle, !isUnlocked && styles.lockedText]}>
                    {achievement.title}
                  </Text>
                  <Text style={[styles.achievementDesc, !isUnlocked && styles.lockedText]}>
                    {achievement.description}
                  </Text>
                </View>
                {isUnlocked && (
                  <View style={styles.unlockedBadge}>
                    <Text style={styles.unlockedText}>✓</Text>
                  </View>
                )}
              </View>
            </GlassCard>
          );
        })}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  container: {
    padding: 20,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.dark.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textMuted,
    marginBottom: 16,
    marginLeft: 38,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.dark.glass,
    borderRadius: 3,
    marginBottom: 24,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.dark.accent,
    borderRadius: 3,
  },
  achievementCard: {
    marginBottom: 12,
  },
  lockedCard: {
    opacity: 0.5,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emojiWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  emojiUnlocked: {
    backgroundColor: Colors.dark.accentGlow,
  },
  emojiLocked: {
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  emoji: {
    fontSize: 22,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 2,
  },
  achievementDesc: {
    fontSize: 12,
    color: Colors.dark.textMuted,
  },
  lockedText: {
    color: Colors.dark.textMuted,
  },
  unlockedBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.dark.successDim,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.success,
  },
  unlockedText: {
    color: Colors.dark.success,
    fontWeight: '800',
    fontSize: 14,
  },
});
