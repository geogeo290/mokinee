import { useNavigation, useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Alert,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import axios from 'axios';
import { API_URL } from '@env';
import { useUserStore } from '../../store';

const { width } = Dimensions.get('window');

export function Discussions() {
  const navigation = useNavigation();
   const { t } = useTranslation();
  const isFocused = useIsFocused();
  const { token, user } = useUserStore();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDiscussions = async () => {
    // Vérification que user existe avant de faire la requête
    if (!user || !user.id) {
      console.error('User non défini');
      setLoading(false);
      return;
    }

    console.log(user);
    try {
      const response = await axios.get(`${API_URL}/chat/mes-discussions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.statut == 200) {
        setDiscussions(response.data.discussions || []);
      } else {
        setDiscussions([]);
      }
    } catch (error) {
      console.error(error.response?.data || error.message);
      Alert.alert(t('discussions.alert.error_title'), 
        t('discussions.errors.network'));
      setDiscussions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      setLoading(true);
      fetchDiscussions();
    }
  }, [isFocused]);

  // Afficher un loader pendant le chargement
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={width * 0.06} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('discussions.header.title')}</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('veterinaires')} 
            style={styles.addButton}
          >
            <View style={styles.addButtonCircle}>
              <Text style={styles.addButtonText}>+</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0a7b46" />
          <Text style={styles.loadingText}>{t('discussions.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={width * 0.06} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('discussions.header.title')}</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('veterinaires')} 
          style={styles.addButton}
        >
          <View style={styles.addButtonCircle}>
            <Text style={styles.addButtonText}>+</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" size={width * 0.05} color="#999" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder={t('discussions.search.placeholder')}
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* Discussion List */}
      <ScrollView style={styles.discussionsList}>
        {discussions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="chat-bubble-outline" size={width * 0.2} color="#ccc" />
            <Text style={styles.emptyText}>{t('discussions.empty.title')}</Text>
            <Text style={styles.emptySubText}>{t('discussions.empty.subtitle')}</Text>
          </View>
        ) : (
          discussions.map((item) => {
            // Vérification de sécurité pour chaque élément
            if (!item || !item.interlocuteur) {
              return null;
            }

            const interlocuteur = item.interlocuteur;
            const lastMessage = item.dernierMessage || '';
            const lastMessageTime = item.dateDernierMessage || '';
            
            // Vérification de sécurité pour user.id
            const unreadCount = user && user.id && interlocuteur.id
              ? (user.id < interlocuteur.id ? item.nonlupetit : item.nonlugrand)
              : 0;

            return (
              <TouchableOpacity
                key={item.discussion_id}
                style={styles.discussionItem}
                onPress={() =>
                  navigation.navigate("message", {
                    discussionId: item.discussion_id,
                    recipientData: {
                      id: interlocuteur.id,
                      nom: interlocuteur.nom || 'Utilisateur',
                      pp: interlocuteur.pp || null
                    }
                  })
                }
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {interlocuteur.nom ? interlocuteur.nom[0].toUpperCase() : '?'}
                  </Text>
                </View>
                <View style={styles.discussionContent}>
                  <Text style={styles.discussionName}>
                    {interlocuteur.nom || 'Utilisateur'}
                  </Text>
                  <Text style={styles.discussionMessage} numberOfLines={1}>
                    {lastMessage}
                  </Text>
                </View>
                <View style={styles.discussionMeta}>
                  <Text style={styles.discussionTime}>{lastMessageTime}</Text>
                  {unreadCount > 0 && (
                    <View style={styles.badgeContainer}>
                      <Text style={styles.badgeText}>{unreadCount}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04,
    paddingVertical: width * 0.03,
    backgroundColor: '#ffffff',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    backgroundColor: "#0a7b46",
    borderRadius: 30,
    width: width * 0.1,
    height: width * 0.1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: width * 0.03,
    marginRight: width * 0.04,
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: '800',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginTop: width * 0.02,
  },
  addButton: {
    marginLeft: width * 0.04,
  },
  addButtonCircle: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.08,
    backgroundColor: "#0a7b46",
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: width * 0.02,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: width * 0.07,
  },
  searchContainer: {
    paddingHorizontal: width * 0.04,
    paddingVertical: width * 0.03,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 25,
    paddingHorizontal: width * 0.04,
    height: width * 0.12,
  },
  searchIcon: {
    marginRight: width * 0.03,
  },
  searchInput: {
    flex: 1,
    fontSize: width * 0.04,
    color: '#000',
  },
  discussionsList: {
    flex: 1,
    paddingHorizontal: width * 0.04,
  },
  discussionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: width * 0.04,
    borderBottomWidth: 0.5,
    borderBottomColor: '#e0e0e0',
  },
  avatar: {
    width: width * 0.13,
    height: width * 0.13,
    borderRadius: width * 0.065,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: width * 0.04,
  },
  avatarText: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#666',
  },
  discussionContent: {
    flex: 1,
  },
  discussionName: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  discussionMessage: {
    fontSize: width * 0.035,
    color: '#666',
  },
  discussionMeta: {
    alignItems: 'flex-end',
  },
  discussionTime: {
    fontSize: width * 0.03,
    color: '#00AA5B',
  },
  badgeContainer: {
    width: width * 0.05,
    height: width * 0.05,
    borderRadius: width * 0.025,
    backgroundColor: '#00AA5B',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  badgeText: {
    fontSize: width * 0.03,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: width * 0.04,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: width * 0.2,
  },
  emptyText: {
    fontSize: width * 0.045,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: width * 0.035,
    color: '#999',
    marginTop: 8,
  },
});