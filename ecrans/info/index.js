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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation, useRoute } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store';
import { API_URL } from '@env';

const { width, height } = Dimensions.get('window');

// Détection des tailles d'écran
const isSmallDevice = height < 700;
const isTinyDevice = height < 600;
const isTablet = width > 600;

// Fonction pour normaliser les tailles
const scale = width / 375;
const normalize = (size) => {
  const newSize = size * scale;
  if (Platform.OS === 'ios') {
    return Math.round(newSize);
  }
  return Math.round(newSize) - 2;
};

export function Info() {
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useTranslation();
  
  // Récupérer les paramètres de navigation
  const { animal, isEdit } = route.params || {};
  
  // Récupérer le token et l'utilisateur depuis Zustand
  const token = useUserStore((state) => state.token);
  const user = useUserStore((state) => state.user);
  
  // États du formulaire
  const [especeAnimale, setEspeceAnimale] = useState('');
  const [codeUnique, setCodeUnique] = useState('');
  const [sexe, setSexe] = useState('');
  const [showSexOptions, setShowSexOptions] = useState(false);
  const [symptome, setSymptome] = useState('');
  const [etat, setEtat] = useState('malade');
  const [showEtatOptions, setShowEtatOptions] = useState(false);
  const [imageUri, setImageUri] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // États d'erreur
  const [especeError, setEspeceError] = useState('');
  const [sexeError, setSexeError] = useState('');
  const [symptomeError, setSymptomeError] = useState('');
  const [etatError, setEtatError] = useState('');
  const [apiError, setApiError] = useState('');

  // Charger les données de l'animal si en mode édition
  useEffect(() => {
    if (isEdit && animal) {
      setEspeceAnimale(animal.especeAnimale || '');
      setCodeUnique(animal.codeUnique?.toString() || '');
      setSexe(animal.sexe || '');
      setSymptome(animal.symptome || '');
      setEtat(animal.etat || 'malade');
      
      // Si l'animal a une photo, construire l'URL complète
      if (animal.photo) {
        // Retirer 'public/' du chemin si présent et construire l'URL complète
        const photoPath = animal.photo.replace('public/', '');
        setImageUri(`${API_URL}/storage/${photoPath}`);
      }
    }
  }, [isEdit, animal]);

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
      t('infoAnim.alertImageTitle'),
      t('infoAnim.alertImageMessage'),
      [
        {
          text: t('infoAnim.alertImageGallery'),
          onPress: async () => {
            await requestPermissions();
            launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
              if (response.assets && response.assets.length > 0) {
                const asset = response.assets[0];
                setImageUri(asset.uri);
                setImageFile({
                  uri: asset.uri,
                  type: asset.type,
                  name: asset.fileName || `image_${Date.now()}.jpg`,
                });
              }
            });
          },
        },
        {
          text: t('infoAnim.alertImageCamera'),
          onPress: async () => {
            await requestPermissions();
            launchCamera({ mediaType: 'photo', quality: 0.8 }, (response) => {
              if (response.assets && response.assets.length > 0) {
                const asset = response.assets[0];
                setImageUri(asset.uri);
                setImageFile({
                  uri: asset.uri,
                  type: asset.type,
                  name: asset.fileName || `image_${Date.now()}.jpg`,
                });
              }
            });
          },
        },
        { text: t('infoAnim.alertImageCancel'), style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const handleSave = async () => {
    let valid = true;
    
    // Réinitialiser les erreurs
    setEspeceError('');
    setSexeError('');
    setSymptomeError('');
    setEtatError('');
    setApiError('');

    // Validation des champs
    if (!especeAnimale.trim()) {
      setEspeceError(t('infoAnim.especeError'));
      valid = false;
    }

    if (!sexe) {
      setSexeError(t('infoAnim.sexeError'));
      valid = false;
    }

    if (!symptome.trim()) {
      setSymptomeError(t('infoAnim.symptomeError'));
      valid = false;
    }

    if (isEdit && !etat) {
      setEtatError(t('infoAnim.etatError'));
      valid = false;
    }

    if (!valid) return;

    // Vérifier le token
    if (!token) {
      Alert.alert(
        t('infoAnim.alertNotConnectedTitle'), 
        t('infoAnim.alertNotConnectedMessage'),
        [
          {
            text: t('infoAnim.alertNotConnectedLogin'),
            onPress: () => navigation.navigate('Connexion')
          },
          {
            text: t('infoAnim.alertNotConnectedCancel'),
            style: 'cancel'
          }
        ]
      );
      return;
    }

    setLoading(true);

    try {
      // Créer un FormData pour envoyer les données avec l'image
      const formData = new FormData();
      formData.append('especeAnimale', especeAnimale.trim());
      formData.append('sexe', sexe);
      formData.append('symptome', symptome.trim());
      formData.append('etat', etat);
      
      // Si en mode édition, ajouter l'ID
      if (isEdit && animal) {
        formData.append('id', animal.id.toString());
      }
      
      // Ajouter le code unique seulement s'il est renseigné
      if (codeUnique && codeUnique.trim()) {
        formData.append('codeUnique', codeUnique.trim());
      }
      
      // Ajouter la photo si elle existe ET si c'est un nouveau fichier (pas une URL existante)
      if (imageFile && imageFile.uri && !imageFile.uri.startsWith('http')) {
        const photoUri = Platform.OS === 'android' 
          ? imageFile.uri 
          : imageFile.uri.replace('file://', '');

        formData.append('photo', {
          uri: photoUri,
          type: imageFile.type || 'image/jpeg',
          name: imageFile.name || `photo_${Date.now()}.jpg`,
        });
      }

      // Choisir l'endpoint selon le mode
      const endpoint = isEdit 
        ? `${API_URL}/mes-animaux-malades/modifier`
        : `${API_URL}/mes-animaux-malades/ajouter`;

      console.log('Envoi vers:', endpoint);
      console.log('Mode édition:', isEdit);

      // Envoyer la requête
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: formData,
      });

      const data = await response.json();
      console.log('Réponse:', data);

      if (data.statut == 200) {
        Alert.alert(
          t('infoAnim.alertSuccessTitle'), 
          isEdit 
            ? t('infoAnim.alertUpdateSuccessMessage')
            : t('infoAnim.alertSuccessMessage'),
          [
            {
              text: t('infoAnim.alertSuccessOk'),
              onPress: () => {
                // Réinitialiser le formulaire
                setEspeceAnimale('');
                setCodeUnique('');
                setSexe('');
                setSymptome('');
                setEtat('malade');
                setImageUri(null);
                setImageFile(null);
                
                // Retourner à l'écran précédent
                navigation.goBack();
              }
            }
          ]
        );
      } else if (data.statut == 422) {
        // Erreur de validation
        if (data.errors && typeof data.errors === 'object') {
          const errors = data.errors;
          let errorMessage = '';
          Object.keys(errors).forEach(key => {
            errorMessage += `${errors[key][0]}\n`;
          });
          setApiError(errorMessage || t('infoAnim.errorValidation'));
        } else {
          setApiError(t('infoAnim.errorValidation'));
        }
      } else if (data.statut == 401) {
        setApiError(t('infoAnim.errorSessionExpired'));
        setTimeout(() => {
          navigation.navigate('Connexion');
        }, 2000);
      } else if (data.exception) {
        // Erreur SQL ou exception du serveur
        console.error('Erreur serveur:', data.message);
        
        // Message utilisateur simplifié
        if (data.message && data.message.includes('codeUnique')) {
          setApiError(t('infoAnim.errorCodeUnique'));
        } else if (data.message && data.message.includes('Duplicate entry')) {
          setApiError(t('infoAnim.errorDuplicate'));
        } else {
          setApiError(t('infoAnim.errorGeneral'));
        }
      } else {
        setApiError(data?.message || t('infoAnim.errorGeneral'));
      }
    } catch (error) {
      console.error('Erreur:', error);
      setApiError(t('infoAnim.errorNetwork'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.flex}>
      {/* En-tête */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <MaterialCommunityIcons 
            name="arrow-left" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>
          {isEdit 
            ? t('infoAnim.headerTitleEdit')
            : t('infoAnim.headerTitle')}
        </Text>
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

        {/* Espèce Animale */}
        <View style={styles.inputContainer}>
          <Icon name="paw" size={normalize(20)} color="#000" style={styles.icon} />
          <TextInput
            placeholder={t('infoAnim.especePlaceholder')}
            placeholderTextColor="#777"
            style={styles.input}
            value={especeAnimale}
            onChangeText={setEspeceAnimale}
            editable={!loading}
          />
        </View>
        {especeError ? <Text style={styles.errorText}>{especeError}</Text> : null}

        {/* Code Unique (optionnel) */}
        <View style={styles.inputContainer}>
          <Icon name="barcode" size={normalize(20)} color="#000" style={styles.icon} />
          <TextInput
            placeholder={t('infoAnim.codePlaceholder')}
            placeholderTextColor="#777"
            style={styles.input}
            value={codeUnique}
            onChangeText={setCodeUnique}
            keyboardType="numeric"
            editable={!loading}
          />
        </View>

        {/* Sexe */}
        <TouchableOpacity
          style={styles.inputContainer}
          onPress={() => !loading && setShowSexOptions(!showSexOptions)}
          activeOpacity={0.7}
        >
          <Icon name="gender-male-female" size={normalize(20)} color="#000" style={styles.icon} />
          <Text style={[styles.input, { color: sexe ? '#000' : '#777' }]}>
            {sexe || t('infoAnim.sexePlaceholder')}
          </Text>
        </TouchableOpacity>
        {sexeError ? <Text style={styles.errorText}>{sexeError}</Text> : null}

        {showSexOptions && (
          <View style={styles.dropdown}>
            <TouchableOpacity 
              onPress={() => { 
                setSexe(t('infoAnim.sexeMale')); 
                setShowSexOptions(false);
                setSexeError('');
              }}
              style={styles.dropdownItemContainer}
              disabled={loading}
            >
              <Text style={styles.dropdownItem}>{t('infoAnim.sexeMale')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => { 
                setSexe(t('infoAnim.sexeFemelle')); 
                setShowSexOptions(false);
                setSexeError('');
              }}
              style={styles.dropdownItemContainer}
              disabled={loading}
            >
              <Text style={styles.dropdownItem}>{t('infoAnim.sexeFemelle')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* État de santé - Visible uniquement en mode édition */}
        {isEdit && (
          <>
            <TouchableOpacity
              style={styles.inputContainer}
              onPress={() => !loading && setShowEtatOptions(!showEtatOptions)}
              activeOpacity={0.7}
            >
              <Icon name="heart-pulse" size={normalize(20)} color="#000" style={styles.icon} />
              <Text style={[styles.input, { color: etat ? '#000' : '#777' }]}>
                {etat || t('infoAnim.etatPlaceholder')}
              </Text>
            </TouchableOpacity>
            {etatError ? <Text style={styles.errorText}>{etatError}</Text> : null}

            {showEtatOptions && (
              <View style={styles.dropdown}>
                <TouchableOpacity 
                  onPress={() => { 
                    setEtat('malade'); 
                    setShowEtatOptions(false);
                    setEtatError('');
                  }}
                  style={styles.dropdownItemContainer}
                  disabled={loading}
                >
                  <Text style={styles.dropdownItem}>
                    {t('infoAnim.etatMalade')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => { 
                    setEtat('en traitement'); 
                    setShowEtatOptions(false);
                    setEtatError('');
                  }}
                  style={styles.dropdownItemContainer}
                  disabled={loading}
                >
                  <Text style={styles.dropdownItem}>
                    {t('infoAnim.etatTraitement')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => { 
                    setEtat('gueri'); 
                    setShowEtatOptions(false);
                    setEtatError('');
                  }}
                  style={styles.dropdownItemContainer}
                  disabled={loading}
                >
                  <Text style={styles.dropdownItem}>
                    {t('infoAnim.etatGueri')}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* Symptômes */}
        <TextInput
          placeholder={t('infoAnim.symptomePlaceholder')}
          placeholderTextColor="#777"
          style={styles.textarea}
          value={symptome}
          onChangeText={setSymptome}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          editable={!loading}
        />
        {symptomeError ? <Text style={styles.errorText}>{symptomeError}</Text> : null}

        {/* Upload d'image */}
        <TouchableOpacity 
          onPress={selectImage} 
          style={styles.imageUploadBox}
          disabled={loading}
        >
          <Icon name="camera-plus" size={normalize(24)} color="#007E33" />
          <Text style={styles.imageUploadText}>
            {imageUri ? t('infoAnim.imageSelected') : t('infoAnim.imageUploadText')}
          </Text>
        </TouchableOpacity>

        {imageUri && (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            {!loading && (
              <TouchableOpacity 
                style={styles.removeImageButton}
                onPress={() => {
                  setImageUri(null);
                  setImageFile(null);
                }}
              >
                <Icon name="close-circle" size={30} color="#ff4444" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Bouton sauvegarder */}
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>
              {isEdit 
                ? t('infoAnim.updateButton')
                : t('infoAnim.saveButton')}
            </Text>
          )}
        </TouchableOpacity>

        {/* Note informative */}
        <View style={styles.infoBox}>
          <Icon name="information" size={normalize(20)} color="#0a7b46" />
          <Text style={styles.infoText}>
            {isEdit 
              ? t('infoAnim.infoTextEdit')
              : t('infoAnim.infoText')}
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
  errorText: {
    color: 'red',
    fontSize: normalize(12),
    marginBottom: 8,
    marginLeft: 5,
  },
  textarea: {
    height: isTinyDevice ? 80 : isTablet ? 120 : 100,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: normalize(6),
    padding: isTinyDevice ? 8 : 10,
    marginBottom: isTinyDevice ? 5 : 8,
    fontSize: normalize(15),
    color: '#000',
    backgroundColor: '#fff',
  },
  dropdown: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: normalize(6),
    marginBottom: isTinyDevice ? 10 : 12,
    backgroundColor: '#f9f9f9',
    overflow: 'hidden',
  },
  dropdownItemContainer: {
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  dropdownItem: {
    padding: isTinyDevice ? 10 : isTablet ? 14 : 12,
    fontSize: normalize(15),
    color: '#000',
  },
  imageUploadBox: {
    borderWidth: 1,
    borderColor: "#0a7b46",
    borderRadius: normalize(6),
    height: isTinyDevice ? 50 : isTablet ? 70 : 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    flexDirection: 'row',
    marginTop: 5,
  },
  imageUploadText: {
    color: '#007E33',
    fontSize: normalize(14),
    fontWeight: '600',
    marginLeft: 8,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  imagePreview: {
    width: '100%',
    height: isTinyDevice ? 160 : isTablet ? 250 : 200,
    borderRadius: normalize(8),
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
  },
  saveButton: {
    backgroundColor: '#007E33',
    paddingVertical: isTinyDevice ? 12 : isTablet ? 16 : 14,
    borderRadius: normalize(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#007E33',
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