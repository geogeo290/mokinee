import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  FlatList,
  Dimensions,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store';
import { API_URL } from '@env';

const { width } = Dimensions.get('window');
const isSmallDevice = width < 360;
const isTablet = width > 768;

export function Mescarnets() {
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useTranslation();
  const { animal } = route.params || {};

  const token = useUserStore((state) => state.token);
  const user = useUserStore((state) => state.user);

  const [consultations, setConsultations] = useState([]);
  const [filteredConsultations, setFilteredConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Charger les consultations au montage
  useEffect(() => {
    fetchConsultations();
  }, []);

  // Rafraîchir quand on revient sur l'écran
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchConsultations();
    });
    return unsubscribe;
  }, [navigation]);

  // Filtrer les consultations quand le texte de recherche change
  useEffect(() => {
    filterConsultations();
  }, [searchText, consultations]);

  const fetchConsultations = async () => {
    if (!token) {
      setError(t('mescarnets.errorMustLogin'));
      setLoading(false);
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_URL}/consultations`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      const data = await response.json();
      console.log('Consultations:', data);

      if (data.statut === 200) {
        setConsultations(data.consultations || []);
        setFilteredConsultations(data.consultations || []);
      } else if (data.statut === 401) {
        setError(t('mescarnets.errorSessionExpired'));
        setTimeout(() => {
          navigation.navigate('Connexion');
        }, 2000);
      } else {
        setError(data.error || t('mescarnets.errorLoading'));
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(t('mescarnets.errorNetwork'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchConsultations();
  };

  const filterConsultations = () => {
    if (!searchText.trim()) {
      setFilteredConsultations(consultations);
      return;
    }

    const filtered = consultations.filter((consultation) => {
      const searchLower = searchText.toLowerCase();
      const especeMatch = consultation.especeAnimale?.toLowerCase().includes(searchLower);
      const dateMatch = consultation.date?.includes(searchText);
      const symptomeMatch = consultation.symptome?.toLowerCase().includes(searchLower);
      return especeMatch || dateMatch || symptomeMatch;
    });

    setFilteredConsultations(filtered);
  };

  const formatDate = (dateString) => {
    if (!dateString) return t('mescarnets.dateUnavailable');
    
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${t('mescarnets.consultationDate')} ${day}/${month}/${year}`;
    } catch (error) {
      return t('mescarnets.dateInvalid');
    }
  };

  const renderConsultationItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('detailconsultation', { consultation: item })}
      style={styles.consultationItem}
      activeOpacity={0.7}
    >
      <View style={styles.consultationContent}>
        <Text style={styles.consultationText}>{formatDate(item.date)}</Text>
        {item.especeAnimale && (
          <Text style={styles.consultationSubText}>
            {item.especeAnimale}
          </Text>
        )}
      </View>
      <Icon name="chevron-right" size={isSmallDevice ? 20 : 24} color="#666" />
    </TouchableOpacity>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Icon name="event-note" size={80} color="#ccc" />
      <Text style={styles.emptyText}>
        {searchText 
          ? t('mescarnets.emptySearchText')
          : t('mescarnets.emptyDefaultText')}
      </Text>
      {user?.statut === 'veterinaire' && !searchText && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('carnetvet', { animal })}
        >
          <Icon name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>{t('mescarnets.addConsultationButton')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={isSmallDevice ? 20 : 24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('mescarnets.headerTitle')}</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={styles.loadingText}>{t('mescarnets.loadingText')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={isSmallDevice ? 20 : 24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('mescarnets.headerTitle')}</Text>
        {user?.statut === 'veterinaire' && (
          <TouchableOpacity 
            style={styles.addIconButton}
            onPress={() => navigation.navigate('carnetvet', { animal })}
            activeOpacity={0.8}
          >
            <Icon name="add" size={isSmallDevice ? 20 : 24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchConsultations} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>{t('mescarnets.retryButton')}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Barre de recherche */}
        <View style={styles.searchContainer}>
          <Icon name="search" size={isSmallDevice ? 18 : 20} color="#ccc" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('mescarnets.searchPlaceholder')}
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#ccc"
          />
          {searchText ? (
            <TouchableOpacity 
              onPress={() => setSearchText('')}
              style={styles.clearButton}
            >
              <Icon name="close" size={isSmallDevice ? 18 : 20} color="#666" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.filterButton}>
              <Icon name="tune" size={isSmallDevice ? 18 : 20} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        {/* Compteur */}
        {filteredConsultations.length > 0 && (
          <Text style={styles.countText}>
            {filteredConsultations.length} {filteredConsultations.length > 1 ? t('mescarnets.countPlural') : t('mescarnets.countSingular')}
          </Text>
        )}

        {/* Liste des consultations */}
        <FlatList
          data={filteredConsultations}
          renderItem={renderConsultationItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContainer,
            filteredConsultations.length === 0 && styles.emptyListContainer
          ]}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={renderEmptyList}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2e7d32']}
              tintColor="#2e7d32"
            />
          }
        />
      </View>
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
    backgroundColor: '#fff',
    paddingHorizontal: isTablet ? 30 : 16,
    paddingVertical: Platform.OS === 'ios' ? 18 : 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },

  backButton: {
    backgroundColor: '#2e7d32',
    borderRadius: isSmallDevice ? 18 : 20,
    width: isSmallDevice ? 35 : 40,
    height: isSmallDevice ? 35 : 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },

  addIconButton: {
    backgroundColor: '#2e7d32',
    borderRadius: isSmallDevice ? 18 : 20,
    width: isSmallDevice ? 35 : 40,
    height: isSmallDevice ? 35 : 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },

  headerTitle: {
    fontSize: isSmallDevice ? 18 : isTablet ? 24 : 20,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },

  content: {
    flex: 1,
    paddingHorizontal: isTablet ? 30 : 16,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },

  errorContainer: {
    backgroundColor: '#ffe6e6',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#ff4444',
    alignItems: 'center',
  },

  errorText: {
    color: '#cc0000',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },

  retryButton: {
    backgroundColor: '#2e7d32',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },

  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: isSmallDevice ? 8 : 12,
    paddingVertical: isSmallDevice ? 6 : 8,
    marginTop: 16,
    marginBottom: 16,
  },

  searchIcon: { marginRight: 8 },

  searchInput: {
    flex: 1,
    fontSize: isSmallDevice ? 14 : 16,
    color: '#000',
    paddingVertical: 4,
  },

  clearButton: { 
    padding: 4,
    marginRight: 4,
  },

  filterButton: { padding: 4 },

  countText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontWeight: '500',
  },

  listContainer: { 
    paddingBottom: 20,
  },

  emptyListContainer: {
    flexGrow: 1,
  },

  consultationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: isSmallDevice ? 12 : 16,
    paddingHorizontal: 4,
    backgroundColor: '#fff',
  },

  consultationContent: {
    flex: 1,
  },

  consultationText: {
    fontSize: isSmallDevice ? 14 : 16,
    color: '#333',
    fontWeight: '500',
  },

  consultationSubText: {
    fontSize: isSmallDevice ? 12 : 13,
    color: '#666',
    marginTop: 4,
  },

  separator: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 4,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },

  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },

  addButton: {
    flexDirection: 'row',
    backgroundColor: '#2e7d32',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  addButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
});