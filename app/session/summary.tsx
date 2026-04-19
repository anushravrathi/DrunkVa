import React, { useRef, useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView,
  Share,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, DrinkColors } from '@/constants/Colors';
import { NeonButton } from '@/components/NeonButton';
import { GlassCard } from '@/components/GlassCard';
import { useSessionStore } from '@/store/useSessionStore';
import { checkAchievements } from '@/lib/metrics';
import { 
  Share2, 
  Home, 
  Download, 
  Clock, 
  Zap,
  Trophy,
} from 'lucide-react-native';
import ViewShot from 'react-native-view-shot';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function SessionSummaryScreen() {
  const router = useRouter();
  const { stats, reset, startTime, drinks, chakhna } = useSessionStore();
  const viewShotRef = useRef<any>(null);
  const [isSharing, setIsSharing] = useState(false);

  const achievements = checkAchievements(stats);
  const unlockedAchievements = achievements.filter(a => a.unlocked);

  const calculateDuration = () => {
    if (!startTime) return "0h 0m";
    const diff = Date.now() - startTime;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleShare = async () => {
    try {
      setIsSharing(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      const uri = await viewShotRef.current.capture();
      
      await Share.share({
        url: uri,
        message: `🍻 My Drunkva Stats: ${stats.buzzPoints} Buzz Points! Download Drunkva to track your sessions!`,
      });
    } catch (error) {
      console.error("Share failed", error);
      Alert.alert("Oops", "Could not share your stats. Try again!");
    } finally {
      setIsSharing(false);
    }
  };

  const handleGoHome = () => {
    reset();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Preview Title */}
        <Text style={styles.previewTitle}>Session Complete! 🎉</Text>
        <Text style={styles.previewSubtitle}>Here are your legendary stats</Text>

        {/* ============================================= */}
        {/* SHAREABLE CARD — TRANSPARENT BACKGROUND       */}
        {/* This is the image that gets exported as PNG    */}
        {/* with transparent bg for Instagram stories     */}
        {/* ============================================= */}
        <ViewShot 
          ref={viewShotRef} 
          options={{ 
            format: 'png', 
            quality: 1,
            result: 'tmpfile',
          }}
          style={styles.viewShot}
        >
          <View style={styles.shareCard}>
            {/* Brand Header */}
            <View style={styles.brandRow}>
              <Text style={styles.brandIcon}>🍺</Text>
              <Text style={styles.brandText}>DRUNKVA</Text>
            </View>
            <Text style={styles.brandSubtitle}>Drunkva Stats</Text>

            {/* Stat Rows — matching reference image layout */}
            <StatRow emoji="🍺" label="Total Drinks" value={String(stats.totalDrinks)} />
            
            <StatRow emoji="✨" label="Buzz Points" value={String(stats.buzzPoints)} highlight />
            
            <StatRow emoji="🕐" label="Time Drinking" value={calculateDuration()} />
            
            <StatRow emoji="🍻" label="Avg Peg Pace" value={`${stats.avgPegPace} min/peg`} />
            
            <StatRow 
              emoji="⚡" 
              label="Chug PR" 
              value={stats.chugPR ? `${Math.floor(stats.chugPR)} s` : '-- s'} 
            />
            
            <StatRow emoji="🤭" label="Burps" value={String(stats.burps)} />
            
            <StatRow emoji="🚽" label="Washroom Trips" value={String(stats.washroomTrips)} />

            {/* Divider */}
            <View style={styles.divider} />

            {/* THE LAST PEG breakdown */}
            <Text style={styles.pegTitle}>THE LAST PEG</Text>
            
            <View style={styles.pegGrid}>
              <View style={styles.pegItem}>
                <Text style={styles.pegEmoji}>🍺</Text>
                <Text style={styles.pegLabel}>Beer</Text>
                <Text style={styles.pegCount}>{stats.beerCount}</Text>
                <Text style={styles.pegUnit}>{stats.beerCount === 1 ? 'Beer' : 'Beers'}</Text>
              </View>
              <View style={styles.pegItem}>
                <Text style={styles.pegEmoji}>🥃</Text>
                <Text style={styles.pegLabel}>Whiskey</Text>
                <Text style={styles.pegCount}>{stats.whiskeyCount}</Text>
                <Text style={styles.pegUnit}>{stats.whiskeyCount === 1 ? 'Peg' : 'Pegs'}</Text>
              </View>
              <View style={styles.pegItem}>
                <Text style={styles.pegEmoji}>🥂</Text>
                <Text style={styles.pegLabel}>Shots</Text>
                <Text style={styles.pegCount}>{stats.shotCount}</Text>
                <Text style={styles.pegUnit}>{stats.shotCount === 1 ? 'Peg' : 'Pegs'}</Text>
              </View>
            </View>

            {/* Chakhna Section */}
            {chakhna.length > 0 && (
              <>
                <Text style={styles.chakhnaTitle}>Chakhna</Text>
                <View style={styles.chakhnaRow}>
                  {chakhna.map((item, i) => (
                    <View key={i} style={styles.chakhnaChip}>
                      <Text style={styles.chakhnaText}>{item}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Threw Up Badge */}
            {stats.threwUp && (
              <View style={styles.threwUpBadge}>
                <Text style={styles.threwUpText}>🤮 CHAMP DOWN</Text>
              </View>
            )}
          </View>
        </ViewShot>

        {/* Achievements */}
        {unlockedAchievements.length > 0 && (
          <>
            <View style={styles.achieveHeader}>
              <Trophy size={18} color={Colors.dark.accent} />
              <Text style={styles.achieveTitle}>Achievements Unlocked!</Text>
            </View>
            <View style={styles.achieveGrid}>
              {unlockedAchievements.map(a => (
                <GlassCard key={a.id} style={styles.achieveCard}>
                  <Text style={styles.achieveEmoji}>{a.emoji}</Text>
                  <Text style={styles.achieveName}>{a.title}</Text>
                  <Text style={styles.achieveDesc}>{a.description}</Text>
                </GlassCard>
              ))}
            </View>
          </>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          <NeonButton 
            title={isSharing ? "Preparing..." : "Share My Stats"}
            onPress={handleShare}
            size="large"
            icon={isSharing ? undefined : <Share2 size={18} color="#000" />}
            disabled={isSharing}
            style={styles.shareBtn}
          />
          
          <NeonButton
            title="Save Image"
            onPress={async () => {
              try {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                const uri = await viewShotRef.current.capture();
                // On iOS, share sheet allows saving to camera roll
                await Share.share({ url: uri });
              } catch (e) {
                console.error(e);
              }
            }}
            type="outline"
            size="medium"
            icon={<Download size={16} color={Colors.dark.accent} />}
            style={styles.saveBtn}
          />
          
          <TouchableOpacity 
            style={styles.homeBtn} 
            onPress={handleGoHome}
            activeOpacity={0.7}
          >
            <Home size={18} color={Colors.dark.textMuted} />
            <Text style={styles.homeBtnText}>Back to Home</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// Reusable stat row component matching the reference image
function StatRow({ 
  emoji, 
  label, 
  value, 
  highlight 
}: { 
  emoji: string; 
  label: string; 
  value: string; 
  highlight?: boolean;
}) {
  return (
    <View style={statStyles.row}>
      <View style={statStyles.left}>
        <Text style={statStyles.emoji}>{emoji}</Text>
        <Text style={statStyles.label}>{label}</Text>
      </View>
      <Text style={[statStyles.value, highlight && statStyles.valueHighlight]}>
        {value}
      </Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  value: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  valueHighlight: {
    color: '#FFD700',
    fontSize: 22,
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  container: {
    padding: 20,
    paddingTop: 12,
    alignItems: 'center',
  },
  previewTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.dark.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  previewSubtitle: {
    fontSize: 14,
    color: Colors.dark.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  // ViewShot wrapper — transparent
  viewShot: {
    backgroundColor: 'transparent',
    marginBottom: 24,
  },
  // Share Card — uses semi-transparent dark bg so it overlays nicely on Instagram stories
  shareCard: {
    width: width - 40,
    backgroundColor: 'rgba(10, 10, 10, 0.75)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 140, 0, 0.25)',
  },
  // Brand
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 2,
  },
  brandIcon: {
    fontSize: 22,
  },
  brandText: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.dark.accent,
    letterSpacing: 4,
  },
  brandSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  // Divider
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 16,
  },
  // Peg Breakdown
  pegTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 2,
    marginBottom: 14,
  },
  pegGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  pegItem: {
    alignItems: 'center',
  },
  pegEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  pegLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '600',
    marginBottom: 4,
  },
  pegCount: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFF',
  },
  pegUnit: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '600',
  },
  // Chakhna
  chakhnaTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.dark.accent,
    marginTop: 20,
    marginBottom: 10,
  },
  chakhnaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chakhnaChip: {
    backgroundColor: 'rgba(255, 140, 0, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 140, 0, 0.2)',
  },
  chakhnaText: {
    color: Colors.dark.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  // Threw Up
  threwUpBadge: {
    marginTop: 20,
    backgroundColor: 'rgba(255, 69, 0, 0.15)',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 69, 0, 0.3)',
  },
  threwUpText: {
    color: '#FF4500',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 1,
  },
  // Achievements
  achieveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  achieveTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  achieveGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
    width: '100%',
  },
  achieveCard: {
    width: (width - 50) / 2,
    alignItems: 'center',
    paddingVertical: 16,
  },
  achieveEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  achieveName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.dark.text,
    textAlign: 'center',
  },
  achieveDesc: {
    fontSize: 10,
    color: Colors.dark.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
  // Actions
  actions: {
    width: '100%',
    gap: 12,
    marginBottom: 50,
  },
  shareBtn: {
    width: '100%',
  },
  saveBtn: {
    width: '100%',
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  homeBtnText: {
    color: Colors.dark.textMuted,
    fontSize: 15,
    fontWeight: '600',
  },
});
