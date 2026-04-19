import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView,
  Alert,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, DrinkColors } from '@/constants/Colors';
import { GlassCard } from '@/components/GlassCard';
import { NeonButton } from '@/components/NeonButton';
import { useSessionStore } from '@/store/useSessionStore';
import { 
  Beer, 
  Flame, 
  Zap, 
  ShieldAlert, 
  Clock,
  Smile,
  ArrowDown,
  TrendingUp,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function ActiveSessionScreen() {
  const router = useRouter();
  const { 
    startTime, 
    drinks,
    addDrink, 
    stats, 
    incrementWashroom, 
    incrementBurps, 
    endSession,
    toggleThrewUp,
    threwUp,
  } = useSessionStore();
  
  const [elapsedTime, setElapsedTime] = useState('00:00:00');
  const drinkScale = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulsing glow animation on the timer
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (!startTime) return;

    const interval = setInterval(() => {
      const diff = Date.now() - startTime;
      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      
      setElapsedTime(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const handleAddDrink = (type: 'beer' | 'whiskey' | 'shot') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    
    // Pop animation
    Animated.sequence([
      Animated.timing(drinkScale, {
        toValue: 1.15,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(drinkScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 20,
        bounciness: 12,
      }),
    ]).start();

    addDrink(type);
  };

  const handleFinish = () => {
    Alert.alert(
      "🏁 Finish Session?",
      "Ready to see your legendary stats?",
      [
        { text: "Not Yet", style: "cancel" },
        { 
          text: "Let's Go! 🔥", 
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            endSession();
            router.replace('/session/summary');
          } 
        }
      ]
    );
  };

  const timerBorderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255, 140, 0, 0.2)', 'rgba(255, 140, 0, 0.5)'],
  });

  const lastDrinkTime = drinks.length > 0 
    ? Math.floor((Date.now() - drinks[drinks.length - 1].timestamp) / 1000)
    : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Session Header */}
        <View style={styles.sessionHeader}>
          <Text style={styles.sessionTitle}>LIVE SESSION</Text>
          <View style={styles.liveDot} />
        </View>

        {/* Timer */}
        <Animated.View style={[styles.timerContainer, { borderColor: timerBorderColor }]}>
          <Clock size={18} color={Colors.dark.accent} />
          <Text style={styles.timerText}>{elapsedTime}</Text>
        </Animated.View>

        {/* Main Stats Row */}
        <Animated.View style={[styles.statsGrid, { transform: [{ scale: drinkScale }] }]}>
          <GlassCard style={styles.statCard}>
            <Flame size={20} color={Colors.dark.accent} />
            <Text style={styles.statValue}>{stats.buzzPoints}</Text>
            <Text style={styles.statLabel}>BUZZ PTS</Text>
          </GlassCard>
          
          <GlassCard style={styles.statCard}>
            <Text style={styles.drinkEmoji}>🍻</Text>
            <Text style={styles.statValue}>{stats.totalDrinks}</Text>
            <Text style={styles.statLabel}>DRINKS</Text>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <ShieldAlert 
              size={20} 
              color={stats.stability < 30 ? Colors.dark.error : stats.stability < 60 ? Colors.dark.warning : Colors.dark.success} 
            />
            <Text style={styles.statValue}>{stats.stability}%</Text>
            <Text style={styles.statLabel}>STABILITY</Text>
          </GlassCard>
        </Animated.View>

        {/* Confidence Bar */}
        <GlassCard style={styles.confidenceCard}>
          <View style={styles.confidenceHeader}>
            <View style={styles.confidenceLeft}>
              <Smile size={16} color={Colors.dark.accent} />
              <Text style={styles.confidenceTitle}>Confidence Level</Text>
            </View>
            <Text style={styles.confidenceValue}>{stats.confidence}%</Text>
          </View>
          <View style={styles.confidenceBarBg}>
            <View style={[
              styles.confidenceBarFill, 
              { width: `${stats.confidence}%` },
              stats.confidence >= 80 && styles.confidenceHigh,
              stats.confidence >= 50 && stats.confidence < 80 && styles.confidenceMid,
            ]} />
          </View>
        </GlassCard>

        {/* Avg Pace & Fastest */}
        {stats.totalDrinks > 0 && (
          <View style={styles.paceRow}>
            <GlassCard style={styles.paceCard}>
              <TrendingUp size={16} color={Colors.dark.textSecondary} />
              <Text style={styles.paceValue}>{stats.avgPegPace}</Text>
              <Text style={styles.paceLabel}>AVG PACE</Text>
            </GlassCard>
            <GlassCard style={styles.paceCard}>
              <Zap size={16} color={Colors.dark.warning} />
              <Text style={styles.paceValue}>
                {stats.chugPR ? `${Math.floor(stats.chugPR)}s` : '--'}
              </Text>
              <Text style={styles.paceLabel}>CHUG PR</Text>
            </GlassCard>
          </View>
        )}

        {/* Add Drink Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Add a Drink</Text>
        </View>

        <View style={styles.drinkButtons}>
          <TouchableOpacity 
            style={[styles.drinkBtn, { borderColor: DrinkColors.beer }]} 
            onPress={() => handleAddDrink('beer')}
            activeOpacity={0.7}
          >
            <Text style={styles.drinkEmoji}>🍺</Text>
            <Text style={[styles.drinkBtnText, { color: DrinkColors.beer }]}>BEER</Text>
            <Text style={styles.drinkBtnSub}>+10 pts</Text>
            {stats.beerCount > 0 && (
              <View style={[styles.drinkBadge, { backgroundColor: DrinkColors.beer }]}>
                <Text style={styles.drinkBadgeText}>{stats.beerCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.drinkBtn, { borderColor: DrinkColors.whiskey }]} 
            onPress={() => handleAddDrink('whiskey')}
            activeOpacity={0.7}
          >
            <Text style={styles.drinkEmoji}>🥃</Text>
            <Text style={[styles.drinkBtnText, { color: DrinkColors.whiskey }]}>WHISKEY</Text>
            <Text style={styles.drinkBtnSub}>+15 pts</Text>
            {stats.whiskeyCount > 0 && (
              <View style={[styles.drinkBadge, { backgroundColor: DrinkColors.whiskey }]}>
                <Text style={styles.drinkBadgeText}>{stats.whiskeyCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.drinkBtn, { borderColor: DrinkColors.shot }]} 
            onPress={() => handleAddDrink('shot')}
            activeOpacity={0.7}
          >
            <Text style={styles.drinkEmoji}>🥂</Text>
            <Text style={[styles.drinkBtnText, { color: DrinkColors.shot }]}>SHOT</Text>
            <Text style={styles.drinkBtnSub}>+12 pts</Text>
            {stats.shotCount > 0 && (
              <View style={[styles.drinkBadge, { backgroundColor: DrinkColors.shot }]}>
                <Text style={styles.drinkBadgeText}>{stats.shotCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Fun Counters */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Fun Stats</Text>
        </View>

        <View style={styles.countersGrid}>
          <TouchableOpacity 
            style={styles.counterBtn} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              incrementWashroom();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.counterIcon}>🚽</Text>
            <Text style={styles.counterValue}>{stats.washroomTrips}</Text>
            <Text style={styles.counterTitle}>Washroom</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.counterBtn} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              incrementBurps();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.counterIcon}>🤭</Text>
            <Text style={styles.counterValue}>{stats.burps}</Text>
            <Text style={styles.counterTitle}>Burps</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.counterBtn, threwUp && styles.counterActive]} 
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              toggleThrewUp();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.counterIcon}>🤮</Text>
            <Text style={styles.counterValue}>{threwUp ? 'YES' : 'NO'}</Text>
            <Text style={styles.counterTitle}>Threw Up</Text>
          </TouchableOpacity>
        </View>

        {/* Drinks Timeline */}
        {drinks.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Timeline</Text>
              <Text style={styles.sectionCount}>{drinks.length} drinks</Text>
            </View>
            <GlassCard style={styles.timelineCard}>
              {drinks.slice(-5).reverse().map((drink: any, index: number) => {
                const time = new Date(drink.timestamp);
                const timeStr = `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`;
                const emoji = drink.type === 'beer' ? '🍺' : drink.type === 'whiskey' ? '🥃' : '🥂';
                return (
                  <View key={drink.id} style={[styles.timelineItem, index < Math.min(drinks.length, 5) - 1 && styles.timelineBorder]}>
                    <Text style={styles.timelineEmoji}>{emoji}</Text>
                    <Text style={styles.timelineName}>{drink.name}</Text>
                    <Text style={styles.timelineTime}>{timeStr}</Text>
                  </View>
                );
              })}
            </GlassCard>
          </>
        )}

        {/* Finish Button */}
        <View style={styles.finishSection}>
          <NeonButton 
            title="Finish Session 🏁" 
            onPress={handleFinish}
            type="outline"
            size="large"
            style={styles.finishBtn}
          />
        </View>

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
    paddingTop: 12,
    paddingBottom: 40,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  sessionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.dark.accent,
    letterSpacing: 3,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4500',
  },
  // Timer
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 10,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: Colors.dark.accentGlow,
    marginBottom: 24,
  },
  timerText: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.dark.accent,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 2,
  },
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFF',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 9,
    color: Colors.dark.textMuted,
    letterSpacing: 1,
    fontWeight: '700',
    marginTop: 2,
  },
  drinkEmoji: {
    fontSize: 20,
  },
  // Confidence
  confidenceCard: {
    marginBottom: 16,
  },
  confidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  confidenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confidenceTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
  },
  confidenceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.dark.accent,
  },
  confidenceBarBg: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  confidenceBarFill: {
    height: '100%',
    backgroundColor: Colors.dark.accent,
    borderRadius: 3,
  },
  confidenceHigh: {
    backgroundColor: Colors.dark.success,
  },
  confidenceMid: {
    backgroundColor: Colors.dark.warning,
  },
  // Pace
  paceRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  paceCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  paceValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.dark.text,
    marginTop: 4,
  },
  paceLabel: {
    fontSize: 9,
    color: Colors.dark.textMuted,
    letterSpacing: 1,
    fontWeight: '700',
    marginTop: 2,
  },
  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  sectionCount: {
    fontSize: 12,
    color: Colors.dark.textMuted,
  },
  // Drink Buttons
  drinkButtons: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  drinkBtn: {
    flex: 1,
    aspectRatio: 0.85,
    borderRadius: 18,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  drinkBtnText: {
    fontWeight: '800',
    marginTop: 6,
    fontSize: 11,
    letterSpacing: 1,
  },
  drinkBtnSub: {
    color: Colors.dark.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  drinkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drinkBadgeText: {
    color: '#000',
    fontSize: 11,
    fontWeight: '900',
  },
  // Counters
  countersGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  counterBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  counterActive: {
    backgroundColor: Colors.dark.errorDim,
    borderColor: 'rgba(255, 69, 0, 0.3)',
  },
  counterIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  counterValue: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  counterTitle: {
    color: Colors.dark.textMuted,
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  // Timeline
  timelineCard: {
    marginBottom: 24,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  timelineBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  timelineEmoji: {
    fontSize: 18,
    marginRight: 10,
  },
  timelineName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  timelineTime: {
    fontSize: 13,
    color: Colors.dark.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  // Finish
  finishSection: {
    marginTop: 8,
  },
  finishBtn: {
    width: '100%',
  },
});
