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
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useUserStore } from '../../store';
import { API_URL } from '@env';
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get('window');

// Détection des tailles d'écran (Laissées non modifiées)
const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;
const isLargeTablet = width > 800;

// Fonction pour normaliser les tailles (Laissées non modifiées)
const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

// Calcul du nombre de colonnes selon la largeur (Laissées non modifiées)
const getNumColumns = () => {
  if (isLargeTablet) return 4;
  if (isTablet) return 3;
  return 2;
};

// Calcul de la largeur des cartes (Laissées non modifiées)
const getCardWidth = () => {
  const numColumns = getNumColumns();
  const totalPadding = 16 * 2;
  const gap = 16 * (numColumns - 1);
  const availableWidth = width - totalPadding - gap;
  return availableWidth / numColumns;
};

export function Carnetvet() {
  const { t } = useTranslation();
  const [searchText, setSearchText] = useState('');
  const navigation = useNavigation();
  
  // Récupérer le token et l'utilisateur depuis Zustand
  const token = useUserStore((state) => state.token);
  const user = useUserStore((state) => state.user);
  
  // États
  const [animalsData, setAnimalsData] = useState([]);
  const [filteredAnimals, setFilteredAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Image par défaut (Laissée non modifiée)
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
      setError(t('vet_carnet_screen.error.not_logged_in')); 
      setLoading(false);
      return;
    }

    try {
      setError('');
      const response = await fetch(`${API_URL}/les-animaux-malades`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      const data = await response.json();
      console.log('Les animaux malades:', data);

      if (data.statut === 200) {
        setAnimalsData(data.animauxmalades || []);
        setFilteredAnimals(data.animauxmalades || []);
      } else if (data.statut === 401) {
        setError(t('vet_carnet_screen.error.access_denied')); 
        setTimeout(() => {
          navigation.navigate('Connexion');
        }, 2000);
      } else {
        setError(data.message || t('vet_carnet_screen.error.default_error')); 
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError(t('vet_carnet_screen.error.network_error')); 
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
      const eleveurMatch = animal.eleveur?.nom?.toLowerCase().includes(searchLower);
      const eleveurPrenomMatch = animal.eleveur?.prenom?.toLowerCase().includes(searchLower);
      const telephoneMatch = animal.eleveur?.telephone?.toString().includes(searchText);
      const communeMatch = animal.eleveur?.commune?.toLowerCase().includes(searchLower);
      return especeMatch || codeMatch || eleveurMatch || eleveurPrenomMatch || telephoneMatch || communeMatch;
    });

    setFilteredAnimals(filtered);
  };

  // Fonction pour obtenir la couleur de l'état (Utilise les clés brutes de la DB)
  const getEtatColor = (etat) => {
    switch(etat?.toLowerCase()) {
      case 'malade':
        return '#d32f2f';
      case 'en traitement':
        return '#f57c00';
      case 'guéri':
        return '#2e7d32';
      default:
        return '#757575';
    }
  };

  // Fonction pour obtenir le badge de l'état
  const getEtatBadge = (etat) => {
    const color = getEtatColor(etat);
    
    // On trouve la clé de traduction basée sur l'état brut
    let etatKey = 'undefined';
    if (etat) {
        const lowerCaseEtat = etat.toLowerCase();
        if (lowerCaseEtat === 'malade') etatKey = 'sick';
        else if (lowerCaseEtat === 'en traitement') etatKey = 'in_treatment';
        else if (lowerCaseEtat === 'guéri' || lowerCaseEtat === 'gueri') etatKey = 'cured';
    }
    const translatedEtat = t(`vet_carnet_screen.animal_card.status.${etatKey}`);

    return (
      // Renvoyer la View avec le Text encapsulé
      <View style={[styles.etatBadge, { backgroundColor: `${color}20` }]}>
        <View style={[styles.etatDot, { backgroundColor: color }]} />
        <Text style={[styles.etatText, { color: color }]}>
          {translatedEtat} 
        </Text>
      </View>
    );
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
              {t('vet_carnet_screen.animal_card.code')}: {item.codeUnique} 
            </Text>
          ) : null}
          
          {/* État de l'animal */}
          {getEtatBadge(item.etat)}
          
         
          {/* Boutons d'action */}
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              onPress={() => navigation.navigate('detailvet', { animal: item })} 
              style={styles.consultButton}
              activeOpacity={0.7}
            >
              <Icon name="visibility" size={normalize(16)} color="#2e7d32" />
              <Text style={styles.consultButtonText}>{t('vet_carnet_screen.animal_card.action_button')}</Text>
            </TouchableOpacity>
            
           
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyList = () => {
    const emptyTextKey = searchText ? 'empty_search' : 'empty_data';
    return (
      <View style={styles.emptyContainer}>
        <Icon name="pets" size={80} color="#ccc" />
        <Text style={styles.emptyText}>
          {t(`vet_carnet_screen.list_info.${emptyTextKey}`)}
        </Text>
      </View>
    );
  };

  // Statistiques rapides
  const renderStats = () => {
    const total = animalsData.length;
    // Note: Les filtres utilisent les clés brutes de la base de données (malade, en traitement, guéri) pour rester cohérents
    const malades = animalsData.filter(a => a.etat?.toLowerCase() === 'malade').length;
    const enTraitement = animalsData.filter(a => a.etat?.toLowerCase() === 'en traitement').length;
    const gueris = animalsData.filter(a => a.etat?.toLowerCase() === 'guéri').length;

    return (
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{total}</Text>
          <Text style={styles.statLabel}>{t('vet_carnet_screen.stats.total')}</Text> 
        </View>
        <View style={[styles.statBox, styles.statBoxRed]}>
          <Text style={[styles.statNumber, styles.statNumberRed]}>{malades}</Text>
          <Text style={styles.statLabel}>{t('vet_carnet_screen.stats.sick')}</Text> 
        </View>
        <View style={[styles.statBox, styles.statBoxOrange]}>
          <Text style={[styles.statNumber, styles.statNumberOrange]}>{enTraitement}</Text>
          <Text style={styles.statLabel}>{t('vet_carnet_screen.stats.in_treatment')}</Text> 
        </View>
        <View style={[styles.statBox, styles.statBoxGreen]}>
          <Text style={[styles.statNumber, styles.statNumberGreen]}>{gueris}</Text>
          <Text style={styles.statLabel}>{t('vet_carnet_screen.stats.cured')}</Text> 
        </View>
      </View>
    );
  };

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
          <Text style={styles.headerTitle}>{t('vet_carnet_screen.header_title')}</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={styles.loadingText}>{t('vet_carnet_screen.loading_text')}</Text> 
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
        <Text style={styles.headerTitle}>{t('vet_carnet_screen.header_title')}</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchAnimals} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>{t('vet_carnet_screen.error.retry_button')}</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Statistiques */}
        {animalsData.length > 0 && renderStats()}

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
            placeholder={t('vet_carnet_screen.search_placeholder')} 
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

        {/* Compteur */}
        {filteredAnimals.length > 0 && (
          <Text style={styles.countText}>
            {filteredAnimals.length === 1 
                ? t('vet_carnet_screen.list_info.count_singular', { count: 1 })
                : t('vet_carnet_screen.list_info.count_plural', { count: filteredAnimals.length })
            }
          </Text>
        )}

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
  placeholder: {
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 12,
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  statBoxRed: {
    backgroundColor: '#ffebee',
  },
  statBoxOrange: {
    backgroundColor: '#fff3e0',
  },
  statBoxGreen: {
    backgroundColor: '#e8f5e9',
  },
  statNumber: {
    fontSize: normalize(20),
    fontWeight: 'bold',
    color: '#333',
  },
  statNumberRed: {
    color: '#d32f2f',
  },
  statNumberOrange: {
    color: '#f57c00',
  },
  statNumberGreen: {
    color: '#2e7d32',
  },
  statLabel: {
    fontSize: normalize(11),
    color: '#666',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: normalize(8),
    paddingHorizontal: 12,
    paddingVertical: isTinyDevice ? 6 : 8,
    marginTop: isTinyDevice ? 8 : 12,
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
    marginBottom: 8,
    textAlign: 'center',
  },
  etatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    marginBottom: 8,
    alignSelf: 'center',
  },
  etatDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  etatText: {
    fontSize: normalize(11),
    fontWeight: '600',
  },
  eleveurInfoCard: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#2e7d32',
  },
  eleveurRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  eleveurTextBold: {
    fontSize: normalize(13),
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  eleveurTextSmall: {
    fontSize: normalize(11),
    color: '#666',
    flex: 1,
  },
  eleveurInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    gap: 4,
  },
  eleveurText: {
    fontSize: normalize(12),
    color: '#666',
    fontWeight: '500',
  },
  symptomeContainer: {
    backgroundColor: '#f5f5f5',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  symptomeLabel: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  symptomeText: {
    fontSize: normalize(12),
    color: '#333',
    lineHeight: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  consultButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e9',
    paddingVertical: isTinyDevice ? 8 : 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  consultButtonText: {
    color: '#2e7d32',
    fontSize: normalize(12),
    fontWeight: '600',
  },
  callButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e3f2fd',
    paddingVertical: isTinyDevice ? 8 : 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 6,
  },
  callButtonText: {
    color: '#1976d2',
    fontSize: normalize(12),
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
    textAlign: 'center',
  },
});