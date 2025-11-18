import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  SafeAreaView,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next'; // Import du hook de traduction
import axios from 'axios';
import { useUserStore } from '../../store';
import { API_URL } from '@env';
import { Platform } from 'react-native';

const { width } = Dimensions.get('window');

export function Veterinaires() {
  const navigation = useNavigation();
  const { t } = useTranslation(); // Initialisation de la traduction
  const { token } = useUserStore();
  const [veterinaires, setVeterinaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVeterinaires = async () => {
      try {
        const response = await axios.get(`${API_URL}/veterinaires`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        if (response.data.status === 200) {
          const filteredData = response.data.veterinaires.filter(vet => vet.user);
          setVeterinaires(filteredData);
        } else {
          setError(t('veterinaires.error.cannotLoad'));
          Alert.alert(t('veterinaires.error.title'), t('veterinaires.error.cannotLoad'));
        }
      } catch (err) {
        console.error("Erreur de l'API:", err.response?.data || err.message);
        setError(t('veterinaires.error.serverError'));
        Alert.alert(t('veterinaires.error.title'), t('veterinaires.error.cannotConnect'));
      } finally {
        setLoading(false);
      }
    };
    fetchVeterinaires();
  }, [token, t]);

  const filteredVeterinaires = veterinaires.filter(vet => {
    const nom = vet.user?.nom || '';
    const prenom = vet.user?.prenom || '';
    return nom.toLowerCase().includes(searchText.toLowerCase()) || 
           prenom.toLowerCase().includes(searchText.toLowerCase());
  });

  const getExperienceText = (experience) => {
    if (experience > 1) {
      return t('veterinaires.card.experience_plural', { count: experience });
    }
    return t('veterinaires.card.experience', { count: experience });
  };

  const renderVetCard = ({ item }) => {
    const photoUrl = item.user?.pp ? `${API_URL}/${item.user.pp}` : null;
    const defaultProfileImage = require('../../assets/images/veterinaire.jpeg');
    
    if (!item.user) return null;

    return (
      <View style={styles.vetCard}>
        <View style={styles.vetImageContainer}>
          <Image
            source={photoUrl ? { uri: photoUrl } : defaultProfileImage}
            style={styles.vetImage}
          />
        </View>
        <Text style={styles.vetName}>
          {t('veterinaires.card.prefix')} {item.user.nom} {item.user.prenom}
        </Text>
        <Text style={styles.vetTitle}>{t('veterinaires.card.certified')}</Text>
        <Text style={styles.vetExperience}>
          {getExperienceText(item.experience)}
        </Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("contactvet", { 
              id: item.user.id,
              nom: `${item.user.nom} ${item.user.prenom}`,
              pp: item.user.pp || null
            })
          }
          style={styles.moreButton}
        >
          <Text style={styles.moreButtonText}>{t('veterinaires.card.moreButton')}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#00AA5B" />
        <Text style={styles.loadingText}>{t('veterinaires.loading.text')}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{t('veterinaires.error.prefix')} {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryButtonText}>{t('veterinaires.error.retryButton')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#ffffff" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('veterinaires.title')}</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('veterinaires.search.placeholder')}
            placeholderTextColor="#999"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* Veterinarians Grid */}
      <FlatList
        data={filteredVeterinaires}
        keyExtractor={(item) => item.user.id.toString()}
        renderItem={renderVetCard}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t('veterinaires.empty.text')}</Text>
          </View>
        }
      />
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
    paddingVertical: 12,
    backgroundColor: '#ffffff',
  },
  backButton: {
    marginRight: 16,
    backgroundColor: "#0a7b46",
    borderRadius: 30,
    width: width * 0.1,
    height: width * 0.1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginRight: width * 0.14,
  },
  searchContainer: { paddingHorizontal: width * 0.04, paddingVertical: 12, backgroundColor: '#ffffff' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: width * 0.04,
    height: 45,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIcon: { marginRight: 12 },
  searchInput: { flex: 1, fontSize: width * 0.04, color: '#000' },
  listContent: { paddingHorizontal: width * 0.02, paddingVertical: 16 },
  gridRow: { flex: 1, justifyContent: 'space-between', marginBottom: 16 },
  vetCard: {
    width: width * 0.45,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: width * 0.04,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  vetImageContainer: { marginBottom: 12 },
  vetImage: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: width * 0.1,
    backgroundColor: '#f0f0f0',
  },
  vetName: { fontSize: width * 0.04, fontWeight: 'bold', color: '#000', textAlign: 'center', marginBottom: 4 },
  vetTitle: { fontSize: width * 0.035, color: '#999', textAlign: 'center', marginBottom: 8 },
  vetExperience: { fontSize: width * 0.035, color: '#000', textAlign: 'center', marginBottom: 12 },
  moreButton: { backgroundColor: 'transparent', paddingVertical: 4 },
  moreButtonText: { fontSize: width * 0.035, color: '#00AA5B', fontWeight: '500' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  errorText: { fontSize: 16, color: 'red', textAlign: 'center' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: '#888', textAlign: 'center' },
  retryButton: { marginTop: 20, paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#0a7b46', borderRadius: 5 },
  retryButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});