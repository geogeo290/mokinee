import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Platform,
  PermissionsAndroid,
  Dimensions,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../../store';
import { API_URL } from '@env';
import { Country, State, City } from "country-state-city";
import { Picker } from '@react-native-picker/picker';

const { width, height } = Dimensions.get('window');

const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;

const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

export function Editer() {
  const navigation = useNavigation();
  const { t, i18n } = useTranslation(); // Ajouter i18n
  const { user, token, setUser } = useUserStore();

  // États du formulaire
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [langue, setLangue] = useState('');
  const [region, setRegion] = useState('');
  const [ville, setVille] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [refreshKey, setRefreshKey] = useState(Date.now());

  // Listes pour les pickers
  const [regions, setRegions] = useState([]);
  const [villes, setVilles] = useState([]);

  // États d'erreur
  const [nomError, setNomError] = useState('');
  const [telephoneError, setTelephoneError] = useState('');
  const [apiError, setApiError] = useState('');

  const photoUrl = user?.pp ? `${API_URL}/storage/${user.pp}?t=${refreshKey}` : null;
  const defaultProfileImage = require('../../assets/images/veterinaire.jpeg');

  // Mapper les langues de la BDD vers les codes i18n
  const langueToI18nCode = {
    'francais': 'fr',
    'anglais': 'en',
    'fulfulbe': 'ff',
    'pidgin': 'pcm'
  };

  // Mapper les codes i18n vers les langues de la BDD
  const i18nCodeToLangue = {
    'fr': 'francais',
    'en': 'anglais',
    'ff': 'fulfulbe',
    'pcm': 'pidgin'
  };

  // Charger les régions du Cameroun
  useEffect(() => {
    const states = State.getStatesOfCountry("CM");
    setRegions(states);
  }, []);

  // Charger les villes quand une région est sélectionnée
  useEffect(() => {
    if (region) {
      const cities = City.getCitiesOfState("CM", region);
      setVilles(cities);
      // Ne pas réinitialiser la ville si elle existe déjà
      if (!ville) {
        setVille("");
      }
    }
  }, [region]);

  useEffect(() => {
    fetchUserData();
  }, []);

  // Rafraîchir quand on revient sur l'écran
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setRefreshKey(Date.now());
      setImageUri(null); // Réinitialiser l'image temporaire
    });

    return unsubscribe;
  }, [navigation]);

  // Gérer le changement de langue en temps réel
  const handleLangueChange = async (newLangue) => {
    setLangue(newLangue);
    
    // Convertir la langue BDD vers le code i18n
    const i18nCode = langueToI18nCode[newLangue];
    if (i18nCode) {
      try {
        await i18n.changeLanguage(i18nCode);
        console.log('Langue changée vers:', i18nCode);
      } catch (error) {
        console.error('Erreur changement langue:', error);
      }
    }
  };

  const fetchUserData = async () => {
    try {
      const response = await fetch(`${API_URL}/profil/${user.id}/edit`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      const data = await response.json();
      console.log('Données utilisateur:', data);

      if (data.statut == 200) {
        const mesinfos = data.mesinfos;
        setNom(mesinfos.nom || '');
        // Convertir en string pour éviter l'erreur de type
        setTelephone(mesinfos.telephone ? String(mesinfos.telephone) : '');
        
        // Charger la langue et synchroniser avec i18n
        const userLangue = mesinfos.langue || 'francais';
        setLangue(userLangue);
        
        // Synchroniser avec i18n
        const i18nCode = langueToI18nCode[userLangue];
        if (i18nCode && i18n.language !== i18nCode) {
          await i18n.changeLanguage(i18nCode);
        }
        
        // Pour la région, on doit trouver le code ISO correspondant
        if (mesinfos.region) {
          const states = State.getStatesOfCountry("CM");
          const foundRegion = states.find(s => s.name === mesinfos.region || s.isoCode === mesinfos.region);
          setRegion(foundRegion ? foundRegion.isoCode : mesinfos.region);
          
          // Charger les villes pour cette région
          if (foundRegion) {
            const cities = City.getCitiesOfState("CM", foundRegion.isoCode);
            setVilles(cities);
          }
        }
        
        // Définir la ville après avoir chargé les villes
        setVille(mesinfos.ville || '');
      }
    } catch (error) {
      console.error('Erreur chargement:', error);
      Alert.alert(t('edit_profile.api_errors.load_title'), t('edit_profile.api_errors.load_fail'));
    } finally {
      setLoadingData(false);
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        ]);
        return granted;
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const selectImage = () => {
    Alert.alert(
      t('edit_profile.photo.alert_title'),
      t('edit_profile.photo.alert_message'),
      [
        {
          text: t('edit_profile.photo.gallery'),
          onPress: async () => {
            await requestPermissions();
            launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
              if (response.assets && response.assets.length > 0) {
                const asset = response.assets[0];
                setImageUri(asset.uri);
                setImageFile({
                  uri: asset.uri,
                  type: asset.type,
                  name: asset.fileName || `profile_${Date.now()}.jpg`,
                });
              }
            });
          },
        },
        {
          text: t('edit_profile.photo.camera'),
          onPress: async () => {
            await requestPermissions();
            launchCamera({ mediaType: 'photo', quality: 0.8 }, (response) => {
              if (response.assets && response.assets.length > 0) {
                const asset = response.assets[0];
                setImageUri(asset.uri);
                setImageFile({
                  uri: asset.uri,
                  type: asset.type,
                  name: asset.fileName || `profile_${Date.now()}.jpg`,
                });
              }
            });
          },
        },
        { text: t('edit_profile.photo.cancel'), style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const handleSave = async () => {
    let valid = true;

    // Réinitialiser les erreurs
    setNomError('');
    setTelephoneError('');
    setApiError('');

    // Validation
    if (!nom.trim()) {
      setNomError(t('edit_profile.validation.name_required'));
      valid = false;
    }

    if (!telephone.trim()) {
      setTelephoneError(t('edit_profile.validation.phone_required'));
      valid = false;
    } else if (telephone.trim().length < 9) {
      setTelephoneError(t('edit_profile.validation.phone_invalid'));
      valid = false;
    }

    if (!valid) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('id', user.id);
      formData.append('nom', nom.trim());
      formData.append('telephone', telephone.trim());
      formData.append('langue', langue || '');
      
      // Envoyer le nom de la région au lieu du code ISO
      const selectedRegion = regions.find(r => r.isoCode === region);
      formData.append('region', selectedRegion ? selectedRegion.name : region);
      formData.append('ville', ville.trim() || '');

      // Ajouter la photo si elle existe
      if (imageFile) {
        const photoUri = Platform.OS === 'android' 
          ? imageFile.uri 
          : imageFile.uri.replace('file://', '');

        formData.append('pp', {
          uri: photoUri,
          type: imageFile.type || 'image/jpeg',
          name: imageFile.name || `profile_${Date.now()}.jpg`,
        });
      }

      console.log('Envoi vers:', `${API_URL}/profil/update`);

      const response = await fetch(`${API_URL}/profil/update`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: formData,
      });

      const data = await response.json();
      console.log('Réponse complète:', JSON.stringify(data, null, 2));

      if (data.statut == 200) {
        // Recharger les données utilisateur fraîches depuis l'API
        try {
          const freshDataResponse = await fetch(`${API_URL}/profil/${user.id}/edit`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json',
            },
          });

          const freshData = await freshDataResponse.json();
          
          if (freshData.statut == 200) {
            // Mettre à jour le store avec les données fraîches
            setUser({
              ...user,
              nom: freshData.mesinfos.nom,
              telephone: String(freshData.mesinfos.telephone),
              pp: freshData.mesinfos.pp,
            });
            
            // Forcer le rafraîchissement de l'image
            setRefreshKey(Date.now());
            setImageUri(null); // Réinitialiser l'aperçu temporaire
          }
        } catch (error) {
          console.error('Erreur rechargement données:', error);
        }

        Alert.alert(
          t('edit_profile.success.title'),
          t('edit_profile.success.message'),
          [
            {
              text: t('edit_profile.success.ok'),
              onPress: () => navigation.goBack()
            }
          ]
        );
      } else if (data.statut == 422) {
        if (data.errors && typeof data.errors === 'object') {
          const errors = data.errors;
          let errorMessage = '';
          Object.keys(errors).forEach(key => {
            errorMessage += `${errors[key][0]}\n`;
          });
          setApiError(errorMessage || t('edit_profile.api_errors.validation_default'));
        } else {
          setApiError(t('edit_profile.api_errors.validation_default'));
        }
      } else if (data.statut == 401) {
        setApiError(t('edit_profile.api_errors.expired_session'));
        setTimeout(() => {
          navigation.navigate('Connexion');
        }, 2000);
      } else {
        setApiError(data?.message || t('edit_profile.api_errors.generic'));
      }
    } catch (error) {
      console.error('Erreur:', error);
      setApiError(t('edit_profile.api_errors.network_fail'));
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <View style={[styles.flex, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#0a7b46" />
        <Text style={styles.loadingText}>{t('edit_profile.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <MaterialIcons 
            name="arrow-back" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>{t('edit_profile.header_title')}</Text>
        <View style={{ width: isTinyDevice ? 36 : isTablet ? 50 : 40 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.container} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {apiError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.apiErrorText}>{apiError}</Text>
          </View>
        ) : null}

        {/* Photo de profil */}
        <View style={styles.photoSection}>
          <View style={styles.photoContainer}>
            <Image
              source={
                imageUri 
                  ? { uri: imageUri } 
                  : (photoUrl ? { uri: photoUrl } : defaultProfileImage)
              }
              style={styles.profilePhoto}
            />
            <TouchableOpacity 
              style={styles.cameraButton}
              onPress={selectImage}
              disabled={loading}
            >
              <Icon name="camera" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.photoHint}>{t('edit_profile.photo.hint')}</Text>
        </View>

        {/* Nom */}
        <View style={styles.inputContainer}>
          <Icon name="account" size={normalize(20)} color="#000" style={styles.icon} />
          <TextInput
            placeholder={t('edit_profile.fields.name')}
            placeholderTextColor="#777"
            style={styles.input}
            value={nom}
            onChangeText={setNom}
            editable={!loading}
          />
        </View>
        {nomError ? <Text style={styles.errorText}>{nomError}</Text> : null}

        {/* Téléphone */}
        <View style={styles.inputContainer}>
          <Icon name="phone" size={normalize(20)} color="#000" style={styles.icon} />
          <TextInput
            placeholder={t('edit_profile.fields.phone')}
            placeholderTextColor="#777"
            style={styles.input}
            value={telephone}
            onChangeText={setTelephone}
            keyboardType="phone-pad"
            maxLength={9}
            editable={!loading}
          />
        </View>
        {telephoneError ? <Text style={styles.errorText}>{telephoneError}</Text> : null}

        {/* Région - PICKER */}
        <View style={styles.inputContainer}>
          <Icon name="map-marker" size={normalize(20)} color="#000" style={styles.icon} />
          <Picker
            selectedValue={region}
            onValueChange={(value) => setRegion(value)}
            style={styles.picker}
            enabled={!loading}
          >
            <Picker.Item label={t('edit_profile.fields.region_placeholder')} value="" />
            {regions.map((r) => (
              <Picker.Item key={r.isoCode} label={r.name} value={r.isoCode} />
            ))}
          </Picker>
          <Icon name="menu-down" size={normalize(20)} color="#666" />
        </View>

        {/* Ville - PICKER */}
        <View style={styles.inputContainer}>
          <Icon name="city" size={normalize(20)} color="#000" style={styles.icon} />
          <Picker
            selectedValue={ville}
            onValueChange={(value) => setVille(value)}
            style={styles.picker}
            enabled={!!region && !loading}
          >
            <Picker.Item label={t('edit_profile.fields.city_placeholder')} value="" />
            {villes.map((v) => (
              <Picker.Item key={v.name} label={v.name} value={v.name} />
            ))}
          </Picker>
          <Icon name="menu-down" size={normalize(20)} color="#666" />
        </View>

        {/* Langue - PICKER avec changement en temps réel */}
        <View style={styles.inputContainer}>
          <Icon name="translate" size={normalize(20)} color="#000" style={styles.icon} />
          <Picker
            selectedValue={langue}
            onValueChange={(value) => handleLangueChange(value)}
            style={styles.picker}
            enabled={!loading}
          >
            <Picker.Item label={t('edit_profile.fields.language_placeholder')} value="" />
            <Picker.Item label={t('edit_profile.fields.language_fr')} value="francais" />
            <Picker.Item label={t('edit_profile.fields.language_en')} value="anglais" />
            <Picker.Item label={t('edit_profile.fields.language_ff')} value="fulfulbe" />
            <Picker.Item label={t('edit_profile.fields.language_pid')} value="pidgin" />
          </Picker>
          <Icon name="menu-down" size={normalize(20)} color="#666" />
        </View>

        

        {/* Bouton sauvegarder */}
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Icon name="content-save" size={normalize(20)} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.saveButtonText}>{t('edit_profile.buttons.save')}</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Note informative */}
        <View style={styles.infoBox}>
          <Icon name="information" size={normalize(20)} color="#0a7b46" />
          <Text style={styles.infoText}>
            {t('edit_profile.info.message')}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: normalize(16),
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: isTablet ? width * 0.05 : 16,
    paddingTop: Platform.OS === 'ios' 
      ? (isTinyDevice ? 40 : isSmallDevice ? 45 : 50) 
      : (isTinyDevice ? 15 : 20),
    paddingBottom: isTinyDevice ? 8 : 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  backButton: {
    backgroundColor: "#0a7b46",
    borderRadius: isTinyDevice ? 18 : isTablet ? 25 : 20,
    width: isTinyDevice ? 36 : isTablet ? 50 : 40,
    height: isTinyDevice ? 36 : isTablet ? 50 : 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: isTinyDevice ? 8 : 12,
  },
  headerTitle: {
    fontSize: isTinyDevice ? normalize(20) : isSmallDevice ? normalize(22) : isTablet ? normalize(28) : normalize(25),
    fontWeight: '800',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginTop: 10,
  },
  container: {
    padding: isTablet ? width * 0.05 : isTinyDevice ? 15 : 20,
    paddingBottom: isTinyDevice ? 40 : 60,
    maxWidth: isTablet ? 700 : '100%',
    alignSelf: 'center',
    width: '100%',
  },
  errorContainer: {
    backgroundColor: '#ffe6e6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#ff4444',
  },
  apiErrorText: {
    color: '#cc0000',
    fontSize: normalize(14),
    textAlign: 'center',
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  photoContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#0a7b46',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0a7b46',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  photoHint: {
    fontSize: normalize(12),
    color: '#666',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: normalize(6),
    marginBottom: isTinyDevice ? 5 : 8,
    paddingHorizontal: isTinyDevice ? 8 : 10,
    backgroundColor: '#fff',
    height: isTinyDevice ? 45 : isTablet ? 55 : 50,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: normalize(15),
    color: '#000',
  },
  picker: {
    flex: 1,
    height: 50,
    color: '#000',
  },
  errorText: {
    color: 'red',
    fontSize: normalize(12),
    marginBottom: 8,
    marginLeft: 5,
  },
  languageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e9',
    padding: 8,
    borderRadius: normalize(6),
    marginBottom: 10,
  },
  languageIndicatorText: {
    fontSize: normalize(12),
    color: '#0a7b46',
    marginLeft: 6,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#0a7b46',
    paddingVertical: isTinyDevice ? 12 : isTablet ? 16 : 14,
    borderRadius: normalize(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    flexDirection: 'row',
    shadowColor: '#0a7b46',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: normalize(16),
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#f0f9f4',
    padding: 12,
    borderRadius: normalize(6),
    marginTop: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#0a7b46',
  },
  infoText: {
    flex: 1,
    fontSize: normalize(12),
    color: '#555',
    marginLeft: 8,
    lineHeight: 18,
  },
});