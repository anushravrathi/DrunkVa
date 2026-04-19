import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import { GlassCard } from '@/components/GlassCard';
import { NeonButton } from '@/components/NeonButton';
import { useSessionStore } from '@/store/useSessionStore';
import { useUserStore } from '@/store/useUserStore';
import {
  Beer,
  Trophy,
  Clock,
  Flame,
  Pencil,
  X,
  Check,
} from 'lucide-react-native';

const { width: screenWidth } = Dimensions.get('window');
const CARD_WIDTH = (screenWidth - 60) / 2; // 2 cards per row with padding + gap

const AVATAR_EMOJIS = ['🍺', '🥃', '🍻', '🥂', '🍷', '🍸', '🍹', '🧉', '🫗', '🔥'];

export default function ProfileScreen() {
  const { completedSessions, totalLifetimeDrinks, totalLifetimeSessions } = useSessionStore();
  const { profile, updateProfile, logout } = useUserStore();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editUsername, setEditUsername] = useState(profile.username);
  const [editEmoji, setEditEmoji] = useState(profile.emoji);

  const totalBuzzPoints = completedSessions.reduce((acc: number, s: any) => acc + s.stats.buzzPoints, 0);
  const totalHours = completedSessions.reduce((acc: number, s: any) => {
    return acc + (s.endTime - s.startTime);
  }, 0);
  const totalHoursDisplay = (totalHours / 3600000).toFixed(1);

  const bestSession = completedSessions.length > 0
    ? completedSessions.reduce((best, s) => s.stats.buzzPoints > best.stats.buzzPoints ? s : best)
    : null;

  const totalAchievements = new Set<string>();
  completedSessions.forEach((s: any) => {
    s.achievements.filter((a: any) => a.unlocked).forEach((a: any) => totalAchievements.add(a.id));
  });

  const openEditModal = () => {
    setEditName(profile.name);
    setEditUsername(profile.username);
    setEditEmoji(profile.emoji);
    setEditModalVisible(true);
  };

  const saveProfile = () => {
    updateProfile({
      name: editName.trim() || 'Drunkva User',
      username: editUsername.trim().replace(/[^a-zA-Z0-9_]/g, '') || 'legend',
      emoji: editEmoji,
    });
    setEditModalVisible(false);
  };

  const handleLogout = () => {
    Alert.alert(
      "Reset Profile",
      "This will clear your local user profile. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Reset", 
          style: "destructive", 
          onPress: () => logout() 
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{profile.emoji}</Text>
          </View>
          <Text style={styles.userName}>{profile.name}</Text>
          <Text style={styles.userHandle}>@{profile.username}</Text>

          <TouchableOpacity style={styles.editBtn} onPress={openEditModal} activeOpacity={0.7}>
            <Pencil size={14} color={Colors.dark.accent} />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid — 2x2 layout */}
        <View style={styles.statsGrid}>
          <GlassCard style={styles.statCard}>
            <Trophy size={20} color={Colors.dark.accent} />
            <Text style={styles.statVal}>{totalLifetimeSessions}</Text>
            <Text style={styles.statLbl}>Sessions</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Beer size={20} color={Colors.dark.accent} />
            <Text style={styles.statVal}>{totalLifetimeDrinks}</Text>
            <Text style={styles.statLbl}>Drinks</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Flame size={20} color={Colors.dark.accent} />
            <Text style={styles.statVal}>{totalBuzzPoints}</Text>
            <Text style={styles.statLbl}>Buzz Pts</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Clock size={20} color={Colors.dark.accent} />
            <Text style={styles.statVal}>{totalHoursDisplay}h</Text>
            <Text style={styles.statLbl}>Total Time</Text>
          </GlassCard>
        </View>

        {/* Best Session */}
        {bestSession && (
          <>
            <Text style={styles.sectionTitle}>🏆 Best Session</Text>
            <GlassCard style={styles.bestCard}>
              <View style={styles.bestRow}>
                <View style={styles.bestStat}>
                  <Text style={styles.bestLabel}>Buzz Pts</Text>
                  <Text style={styles.bestValue}>{bestSession.stats.buzzPoints}</Text>
                </View>
                <View style={styles.bestDivider} />
                <View style={styles.bestStat}>
                  <Text style={styles.bestLabel}>Drinks</Text>
                  <Text style={styles.bestValue}>{bestSession.stats.totalDrinks}</Text>
                </View>
                <View style={styles.bestDivider} />
                <View style={styles.bestStat}>
                  <Text style={styles.bestLabel}>Stability</Text>
                  <Text style={styles.bestValue}>{bestSession.stats.stability}%</Text>
                </View>
              </View>
            </GlassCard>
          </>
        )}

        {/* Achievements */}
        <Text style={styles.sectionTitle}>⚡ Achievements</Text>
        <GlassCard>
          <View style={styles.achieveRow}>
            <Text style={styles.achieveCount}>{totalAchievements.size}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.achieveLabel}>Achievements Unlocked</Text>
              <Text style={styles.achieveDesc}>Keep drinking, keep earning!</Text>
            </View>
          </View>
        </GlassCard>

        {/* Logout Section */}
        <TouchableOpacity 
          style={styles.logoutBtn} 
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Reset Profile</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ===== EDIT PROFILE MODAL ===== */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <X size={24} color={Colors.dark.textMuted} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={saveProfile}>
                <Check size={24} color={Colors.dark.accent} />
              </TouchableOpacity>
            </View>

            {/* Avatar Picker */}
            <Text style={styles.fieldLabel}>Choose Avatar</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiScroll}>
              <View style={styles.emojiRow}>
                {AVATAR_EMOJIS.map((emoji) => (
                  <TouchableOpacity
                    key={emoji}
                    style={[
                      styles.emojiOption,
                      editEmoji === emoji && styles.emojiOptionSelected,
                    ]}
                    onPress={() => setEditEmoji(emoji)}
                  >
                    <Text style={styles.emojiText}>{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Name */}
            <Text style={styles.fieldLabel}>Display Name</Text>
            <TextInput
              style={styles.textInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Your name"
              placeholderTextColor={Colors.dark.textMuted}
              maxLength={30}
              autoCapitalize="words"
            />

            {/* Username */}
            <Text style={styles.fieldLabel}>Username</Text>
            <View style={styles.usernameRow}>
              <Text style={styles.atSymbol}>@</Text>
              <TextInput
                style={[styles.textInput, styles.usernameInput]}
                value={editUsername}
                onChangeText={(text) => setEditUsername(text.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="username"
                placeholderTextColor={Colors.dark.textMuted}
                maxLength={20}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Save Button */}
            <NeonButton
              title="Save Changes"
              onPress={saveProfile}
              style={styles.saveBtn}
              icon={<Check size={16} color="#000" />}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  // Profile Header
  profileHeader: {
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 10,
  },
  avatarContainer: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.dark.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: Colors.dark.accent,
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 38,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.dark.text,
  },
  userHandle: {
    fontSize: 14,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.dark.accentGlow,
    borderWidth: 1,
    borderColor: 'rgba(255, 140, 0, 0.25)',
  },
  editBtnText: {
    color: Colors.dark.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  // Stats Grid — 2 per row
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
    gap: 12,
  },
  statCard: {
    width: CARD_WIDTH,
    alignItems: 'center',
    paddingVertical: 20,
  },
  statVal: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.dark.text,
    marginTop: 8,
  },
  statLbl: {
    fontSize: 11,
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  // Sections
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.dark.text,
    marginBottom: 12,
  },
  // Best Session
  bestCard: {
    marginBottom: 28,
  },
  bestRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  bestStat: {
    alignItems: 'center',
    flex: 1,
  },
  bestLabel: {
    fontSize: 11,
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bestValue: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.dark.accent,
    marginTop: 4,
  },
  bestDivider: {
    width: 1,
    height: 35,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  // Achievements
  achieveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  achieveCount: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.dark.accent,
  },
  achieveLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
  },
  achieveDesc: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 2,
  },
  // ====== MODAL ======
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalContent: {
    backgroundColor: '#111111',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.dark.text,
    letterSpacing: 0.5,
  },
  // Fields
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.dark.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 4,
  },
  textInput: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 16,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  atSymbol: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.dark.textMuted,
    marginRight: 4,
    marginLeft: 4,
  },
  usernameInput: {
    flex: 1,
    marginBottom: 0,
  },
  // Emoji Picker
  emojiScroll: {
    marginBottom: 20,
  },
  emojiRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
  },
  emojiOption: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  emojiOptionSelected: {
    backgroundColor: Colors.dark.accentGlow,
    borderColor: Colors.dark.accent,
  },
  emojiText: {
    fontSize: 22,
  },
  // Save
  saveBtn: {
    marginTop: 8,
    width: '100%',
  },
  logoutBtn: {
    marginTop: 40,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 69, 0, 0.2)',
  },
  logoutText: {
    color: '#FF4500',
    fontWeight: '700',
    fontSize: 16,
  },
});
