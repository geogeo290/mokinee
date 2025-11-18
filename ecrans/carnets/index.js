import { useNavigation } from '@react-navigation/native';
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
  Image,
  Dimensions,
  Platform,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useUserStore } from '../../store';
import { API_URL } from '@env';

const { width, height } = Dimensions.get('window');


// Détection des tailles d'écran
const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;
const isLargeTablet = width > 800;

// Fonction pour normaliser les tailles
const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

// Calcul du nombre de colonnes selon la largeur
const getNumColumns = () => {
  if (isLargeTablet) return 4;
  if (isTablet) return 3;
  return 2;
};

// Calcul de la largeur des cartes
const getCardWidth = () => {
  const numColumns = getNumColumns();
  const totalPadding = 16 * 2;
  const gap = 16 * (numColumns - 1);
  const availableWidth = width - totalPadding - gap;
  return availableWidth / numColumns;
};

export function Carnets() {
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
    const { t } = useTranslation();
  
  // Récupérer le token et l'utilisateur depuis Zustand
  const token = useUserStore((state) => state.token);
  const user = useUserStore((state) => state.user);
  
  // États
  const [animalsData, setAnimalsData] = useState([]);
  const [filteredAnimals, setFilteredAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Image par défaut - assurez-vous que le chemin est correct
  const defaultAnimalImage = require('../../assets/images/boeufs.jpg');

  // Charger les animaux au montage du composant
  useEffect(() => {
    fetchAnimals();
  }, []);

  // Rafraîchir quand on revient sur l'écran
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAnimals();
    });
    return unsubscribe;
  }, [navigation]);

  // Filtrer les animaux quand le texte de recherche change
  useEffect(() => {
    filterAnimals();
  }, [searchText, animalsData]);

  const fetchAnimals = async () => {
    if (!token) {
      setError(t('carnets.errors.notConnected'));
      setLoading(false);
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_URL}/mes-animaux-malades`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      const data = await response.json();
      console.log('Animaux malades:', data);

      if (data.statut === 200) {
        setAnimalsData(data.animauxmalades || []);
        setFilteredAnimals(data.animauxmalades || []);
      } else if (data.statut === 401) {
        setError(t('carnets.errors.sessionExpired'));
        setTimeout(() => {
          navigation.navigate('Connexion');
        }, 2000);
      } else {
        setError(data.message || t('carnets.errors.loadingError'));
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(t('carnets.errors.networkError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAnimals();
  };

  const filterAnimals = () => {
    if (!searchText.trim()) {
      setFilteredAnimals(animalsData);
      return;
    }

    const filtered = animalsData.filter((animal) => {
      const searchLower = searchText.toLowerCase();
      const especeMatch = animal.especeAnimale?.toLowerCase().includes(searchLower);
      const codeMatch = animal.codeUnique?.toString().includes(searchText);
      return especeMatch || codeMatch;
    });

    setFilteredAnimals(filtered);
  };

  const handleDelete = (item) => {
    Alert.alert(
      t('carnets.alert.deleteTitle'),
      t('carnets.alert.deleteMessage', { animalName: item.especeAnimale }),
      [
        {
          text: t('carnets.alert.cancel'),
          style: 'cancel'
        },
        {
          text: t('carnets.alert.deleteConfirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_URL}/mes-animaux-malades/supprimer/${item.id}`, {
                method: 'GET',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Accept': 'application/json',
                },
              });

              const data = await response.json();

              if (data.statut === 200) {
                Alert.alert(t('carnets.alert.successTitle'), t('carnets.alert.deleteSuccess'));
                fetchAnimals(); // Recharger la liste
              } else {
                Alert.alert(t('carnets.alert.errorTitle'), data.message || t('carnets.alert.deleteError'));
              }
            } catch (error) {
              console.error('Erreur:', error);
              Alert.alert(t('carnets.alert.errorTitle'), t('carnets.errors.networkError'));
            }
          }
        }
      ]
    );
  };

  const handleEdit = (item) => {
    navigation.navigate('info', { animal: item, isEdit: true });
  };

  const renderAnimalCard = ({ item }) => {
    return (
      <View style={[styles.cardContainer, { width: getCardWidth() }]}>
        <Image 
          source={defaultAnimalImage} 
          style={styles.animalImage}
        />
        <View style={styles.cardContent}>
          <Text style={styles.animalName} numberOfLines={1}>
            {item.especeAnimale}
          </Text>
          {item.codeUnique ? (
            <Text style={styles.animalCode} numberOfLines={1}>
              {t('carnets.card.code')}: {item.codeUnique}
            </Text>
          ) : null}
          
          {/* Boutons d'action */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              onPress={() => navigation.navigate('mescarnets', { animal: item })} 
              style={styles.consultButton}
              activeOpacity={0.7}
            >
              <Icon name="visibility" size={normalize(16)} color="#2e7d32" />
              <Text style={styles.consultButtonText}>{t('carnets.card.consult')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => handleEdit(item)} 
              style={styles.editButton}
              activeOpacity={0.7}
            >
              <Icon name="edit" size={normalize(16)} color= "#2e7d32"/>
              <Text style={styles.editButtonText}>{t('carnets.card.edit')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => handleDelete(item)} 
              style={styles.deleteButton}
              activeOpacity={0.7}
            >
              <Icon name="delete" size={normalize(16)} color="#d32f2f" />
              <Text style={styles.deleteButtonText}>{t('carnets.card.delete')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Icon name="pets" size={80} color="#ccc" />
      <Text style={styles.emptyText}>
        {searchText 
           ? t('carnets.empty.noAnimalFound')
          : t('carnets.empty.noAnimalRegistered')}
      </Text>
      {!searchText && (
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('info')}
        >
          <Icon name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>{t('carnets.empty.addAnimal')}</Text>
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
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon 
              name="arrow-back" 
              size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
              color="#fff" 
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('carnets.header.title')}</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={styles.loadingText}>{t('carnets.loading')}</Text>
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
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Icon 
            name="arrow-back" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('carnets.header.title')}</Text>
        <TouchableOpacity 
          style={styles.addIconButton}
          onPress={() => navigation.navigate('info')}
          activeOpacity={0.8}
        >
          <Icon 
            name="add" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchAnimals} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>{t('carnets.errors.retry')}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Barre de recherche */}
        <View style={styles.searchContainer}>
          <Icon 
            name="search" 
            size={normalize(20)} 
            color="#ccc" 
            style={styles.searchIcon} 
          />
          <TextInput
            style={styles.searchInput}
            placeholder={t('carnets.search.placeholder')}
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#ccc"
          />
          {searchText ? (
            <TouchableOpacity 
              onPress={() => setSearchText('')}
              style={styles.clearButton}
            >
              <Icon name="close" size={normalize(20)} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>

       

        {/* Liste des animaux */}
        <FlatList
          data={filteredAnimals}
          renderItem={renderAnimalCard}
          keyExtractor={(item) => item.id.toString()}
          key={getNumColumns()}
          numColumns={getNumColumns()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContainer,
            filteredAnimals.length === 0 && styles.emptyListContainer
          ]}
          columnWrapperStyle={getNumColumns() > 1 && filteredAnimals.length > 0 ? styles.row : null}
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
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: isTablet ? width * 0.05 : 16,
    paddingVertical: isTinyDevice ? 10 : 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    backgroundColor: '#2e7d32',
    borderRadius: isTinyDevice ? 18 : isTablet ? 25 : 20,
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
    height: isTinyDevice ? 36 : isTablet ? 50 : 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addIconButton: {
    backgroundColor: '#2e7d32',
    borderRadius: isTinyDevice ? 18 : isTablet ? 25 : 20,
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
    height: isTinyDevice ? 36 : isTablet ? 50 : 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: isTinyDevice ? normalize(18) : isSmallDevice ? normalize(19) : isTablet ? normalize(24) : normalize(20),
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: isTablet ? width * 0.05 : 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: normalize(16),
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
    fontSize: normalize(14),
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
    fontSize: normalize(14),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: normalize(8),
    paddingHorizontal: 12,
    paddingVertical: isTinyDevice ? 6 : 8,
    marginTop: isTinyDevice ? 12 : 16,
    marginBottom: isTinyDevice ? 12 : 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    minHeight: isTinyDevice ? 42 : isTablet ? 52 : 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: normalize(16),
    color: '#000',
    paddingVertical: 4,
  },
  clearButton: {
    padding: isTinyDevice ? 2 : 4,
  },
  countText: {
    fontSize: normalize(14),
    color: '#666',
    marginBottom: 12,
    fontWeight: '500',
  },
  listContainer: {
    paddingBottom: isTinyDevice ? 15 : 20,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: isTinyDevice ? 12 : 16,
  },
  cardContainer: {
    backgroundColor: '#fff',
    borderRadius: normalize(12),
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    overflow: 'hidden',
    marginBottom: isTinyDevice ? 12 : 16,
  },
  animalImage: {
    width: '100%',
    height: isTinyDevice ? 110 : isTablet ? 180 : 140,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: isTinyDevice ? 10 : isTablet ? 16 : 12,
  },
  animalName: {
    fontSize: isTinyDevice ? normalize(14) : normalize(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  animalCode: {
    fontSize: isTinyDevice ? normalize(11) : normalize(12),
    color: '#666',
    marginBottom: isTinyDevice ? 8 : 10,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'column',
    width: '100%',
    gap: 6,
    marginTop: 4,
  },
  consultButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e9',
    paddingVertical: isTinyDevice ? 6 : 8,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  consultButtonText: {
    color: '#2e7d32',
    fontSize: normalize(13),
    fontWeight: '600',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e9',
    paddingVertical: isTinyDevice ? 6 : 8,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  editButtonText: {
    color: '#2e7d32',
    fontSize: normalize(13),
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffebee',
    paddingVertical: isTinyDevice ? 6 : 8,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  deleteButtonText: {
    color: '#d32f2f',
    fontSize: normalize(13),
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: normalize(16),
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
    fontSize: normalize(16),
    fontWeight: '600',
    marginLeft: 8,
  },
});