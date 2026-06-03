import { Colors } from '@/constants/colors';
import { Conversation, fetchConversations } from '@/services/messages.service';
import { useAuthStore } from '@/store/auth.store';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function timeAgo(dateStr?: string) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'À l\'instant';
  if (mins < 60) return `${mins}min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}j`;
}

function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.avatarLetter, { fontSize: size * 0.42 }]}>
        {name?.[0]?.toUpperCase() ?? '?'}
      </Text>
    </View>
  );
}

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await fetchConversations();
      setConvs(data);
    } catch {
      setConvs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalUnread = convs.reduce((s, c) => s + c.unreadCount, 0);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Messages</Text>
          {totalUnread > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{totalUnread}</Text>
            </View>
          )}
        </View>
        <Text style={styles.subtitle}>Conversations avec vos clients</Text>
      </View>

      <FlatList
        data={convs}
        keyExtractor={(c) => c.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            tintColor={Colors.gold}
            colors={[Colors.gold]}
          />
        }
        renderItem={({ item }) => {
          // Le producteur voit le nom du consommateur
          const clientName = item.consumerName;
          const hasUnread = item.unreadCount > 0;

          return (
            <TouchableOpacity
              style={[styles.convItem, hasUnread && styles.convItemUnread]}
              onPress={() => router.push(`/conversation/${item.id}` as any)}
              activeOpacity={0.75}
            >
              <Avatar name={clientName} size={50} />

              <View style={styles.convContent}>
                <View style={styles.convRow}>
                  <Text style={[styles.convName, hasUnread && styles.convNameBold]} numberOfLines={1}>
                    {clientName}
                  </Text>
                  <Text style={styles.convTime}>{timeAgo(item.lastMessageAt)}</Text>
                </View>

                {item.offerTitle && (
                  <Text style={styles.offerTag} numberOfLines={1}>
                    🌿 {item.offerTitle}
                  </Text>
                )}

                <View style={styles.convRow}>
                  <Text style={[styles.lastMsg, hasUnread && styles.lastMsgBold]} numberOfLines={1}>
                    {item.lastMessage ?? 'Aucun message'}
                  </Text>
                  {hasUnread && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{item.unreadCount}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ItemSeparatorComponent={() => (
          <View style={{ height: 1, backgroundColor: Colors.border, marginLeft: 70 }} />
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Text style={{ fontSize: 52, marginBottom: 16 }}>💬</Text>
              <Text style={styles.emptyTitle}>Aucun message</Text>
              <Text style={styles.emptyBody}>
                Les clients qui vous contactent depuis une offre apparaîtront ici.
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },

  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  title: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 28, color: Colors.textPrimary },
  headerBadge: {
    backgroundColor: Colors.gold, borderRadius: 10,
    minWidth: 22, height: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
  },
  headerBadgeText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 12, color: Colors.bg },
  subtitle: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 12, color: Colors.textSecondary },

  convItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14, gap: 12,
    backgroundColor: Colors.bg,
  },
  convItemUnread: { backgroundColor: Colors.card },
  avatar: {
    backgroundColor: Colors.goldDim,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    borderWidth: 1, borderColor: Colors.goldBorder,
  },
  avatarLetter: { fontFamily: 'InstrumentSerif_400Regular', color: Colors.gold },

  convContent: { flex: 1, gap: 2 },
  convRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  convName: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 15, color: Colors.textPrimary, flex: 1 },
  convNameBold: { fontFamily: 'IBMPlexSans_600SemiBold' },
  convTime: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.textDim, flexShrink: 0 },
  offerTag: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 11, color: Colors.green },
  lastMsg: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 13, color: Colors.textSecondary, flex: 1 },
  lastMsgBold: { fontFamily: 'IBMPlexSans_500Medium', color: Colors.textPrimary },

  unreadBadge: {
    backgroundColor: Colors.gold, borderRadius: 10,
    minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5,
  },
  unreadText: { fontFamily: 'IBMPlexSans_600SemiBold', fontSize: 11, color: Colors.bg },

  empty: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyTitle: { fontFamily: 'InstrumentSerif_400Regular', fontSize: 20, color: Colors.textPrimary, marginBottom: 8 },
  emptyBody: { fontFamily: 'IBMPlexSans_400Regular', fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
});
