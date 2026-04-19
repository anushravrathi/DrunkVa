import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { GlassCard } from '@/components/GlassCard';
import { NeonButton } from '@/components/NeonButton';
import { useSessionStore } from '@/store/useSessionStore';
import { useUserStore } from '@/store/useUserStore';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Beer, 
  Trophy, 
  Clock, 
  Play, 
  TrendingUp, 
  Flame, 
  ChevronRight,
  Zap,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { 
    isActive, 
    startSession, 
    completedSessions, 
    totalLifetimeDrinks, 
    totalLifetimeSessions 
  } = useSessionStore();
  const { profile } = useUserStore();

  React.useEffect(() => {
    console.log('DRUNKVA: Home Screen Mounted');
  }, []);

  const handleStartSession = () => {
    if (!isActive) {
      startSession();
    }
    router.push('/session/active');
  };

  const formatDuration = (start: number, end: number) => {
    const diff = end - start;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getSessionVibe = (drinkCount: number): string => {
    if (drinkCount >= 10) return "Legendary night! 🔥";
    if (drinkCount >= 7) return "Life of the party! 🎉";
    if (drinkCount >= 4) return "Solid session 💪";
    if (drinkCount >= 2) return "Chill vibes 😎";
    return "Quick sip 🍺";
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brandName}>DRUNKVA</Text>
            <Text style={styles.subtitle}>Track your vibe 🍻</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileBtn}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Text style={styles.profileEmoji}>{profile.emoji}</Text>
          </TouchableOpacity>
        </View>

        {/* Lifetime Stats Card */}
        <GlassCard style={styles.lifetimeCard}>
          <View style={styles.lifetimeRow}>
            <View style={styles.lifetimeStat}>
              <View style={styles.lifetimeIconWrap}>
                <Trophy size={18} color={Colors.dark.accent} />
              </View>
              <Text style={styles.lifetimeValue}>{totalLifetimeSessions}</Text>
              <Text style={styles.lifetimeLabel}>Sessions</Text>
            </View>
            <View style={styles.lifetimeDivider} />
            <View style={styles.lifetimeStat}>
              <View style={styles.lifetimeIconWrap}>
                <Beer size={18} color={Colors.dark.accent} />
              </View>
              <Text style={styles.lifetimeValue}>{totalLifetimeDrinks}</Text>
              <Text style={styles.lifetimeLabel}>Drinks</Text>
            </View>
            <View style={styles.lifetimeDivider} />
            <View style={styles.lifetimeStat}>
              <View style={styles.lifetimeIconWrap}>
                <Flame size={18} color={Colors.dark.accent} />
              </View>
              <Text style={styles.lifetimeValue}>
                {completedSessions.length > 0 
                  ? completedSessions.reduce((acc, s) => acc + s.stats.buzzPoints, 0) 
                  : 0}
              </Text>
              <Text style={styles.lifetimeLabel}>Buzz Pts</Text>
            </View>
          </View>
        </GlassCard>

        {/* Start Session CTA */}
        <TouchableOpacity 
          style={styles.startContainer}
          activeOpacity={0.85}
          onPress={handleStartSession}
        >
          <LinearGradient
            colors={['#FF8C00', '#FF6B00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.startGradient}
          >
            <View style={styles.startContent}>
              <View style={styles.startLeft}>
                <Text style={styles.startTitle}>
                  {isActive ? '🔥 Continue Session' : '🍺 Start Session'}
                </Text>
                <Text style={styles.startDesc}>
                  {isActive ? 'Your session is still running!' : 'Track your drinks and earn buzz points'}
                </Text>
              </View>
              <View style={styles.playIconWrap}>
                <Play size={28} color="#000" fill="#000" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Recent Sessions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Sessions</Text>
          {completedSessions.length > 0 && (
            <Text style={styles.sectionCount}>{completedSessions.length} total</Text>
          )}
        </View>
        
        {completedSessions.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🍻</Text>
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptyDesc}>Start your first session and your stats will show here!</Text>
          </GlassCard>
        ) : (
          completedSessions.slice(0, 5).map((session, index) => (
            <GlassCard style={styles.sessionItem} key={session.id}>
              <View style={styles.sessionRow}>
                <View style={styles.sessionLeft}>
                  <View style={styles.sessionBadge}>
                    <Text style={styles.sessionBadgeText}>#{completedSessions.length - index}</Text>
                  </View>
                  <View>
                    <Text style={styles.sessionDrinks}>
                      {session.stats.totalDrinks} Drinks • {formatDuration(session.startTime, session.endTime)}
                    </Text>
                    <Text style={styles.sessionVibe}>
                      {getSessionVibe(session.stats.totalDrinks)}
                    </Text>
                  </View>
                </View>
                <View style={styles.sessionRight}>
                  <Flame size={14} color={Colors.dark.accent} />
                  <Text style={styles.sessionBuzz}>{session.stats.buzzPoints}</Text>
                </View>
              </View>
              {session.achievements.filter(a => a.unlocked).length > 0 && (
                <View style={styles.sessionAchievements}>
                  {session.achievements.filter(a => a.unlocked).map(a => (
                    <Text key={a.id} style={styles.achievementEmoji}>{a.emoji}</Text>
                  ))}
                </View>
              )}
            </GlassCard>
          ))
        )}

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
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.dark.accent,
    letterSpacing: 3,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  profileBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.dark.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 140, 0, 0.3)',
  },
  profileEmoji: {
    fontSize: 22,
  },
  // Lifetime Stats
  lifetimeCard: {
    marginBottom: 24,
  },
  lifetimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  lifetimeStat: {
    alignItems: 'center',
    flex: 1,
  },
  lifetimeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  lifetimeValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.dark.text,
  },
  lifetimeLabel: {
    fontSize: 11,
    color: Colors.dark.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  lifetimeDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  // Start Button
  startContainer: {
    marginBottom: 32,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#FF8C00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  startGradient: {
    borderRadius: 20,
  },
  startContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
  },
  startLeft: {
    flex: 1,
    marginRight: 16,
  },
  startTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000',
    marginBottom: 4,
  },
  startDesc: {
    fontSize: 13,
    color: 'rgba(0,0,0,0.6)',
    fontWeight: '500',
  },
  playIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  sectionCount: {
    fontSize: 13,
    color: Colors.dark.textMuted,
  },
  // Empty
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 13,
    color: Colors.dark.textMuted,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  // Session Items
  sessionItem: {
    marginBottom: 12,
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sessionBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sessionBadgeText: {
    color: Colors.dark.accent,
    fontWeight: '800',
    fontSize: 13,
  },
  sessionDrinks: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  sessionVibe: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  sessionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.accentGlow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  sessionBuzz: {
    color: Colors.dark.accent,
    fontWeight: '800',
    marginLeft: 4,
    fontSize: 14,
  },
  sessionAchievements: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 6,
  },
  achievementEmoji: {
    fontSize: 16,
  },
});
