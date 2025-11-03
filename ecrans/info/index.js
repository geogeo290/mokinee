import React, { useState } from 'react';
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
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'react-native';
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
  
  // Récupérer le token et l'utilisateur depuis Zustand
  const token = useUserStore((state) => state.token);
  const user = useUserStore((state) => state.user);
  
  // États du formulaire
  const [especeAnimale, setEspeceAnimale] = useState('');
  const [codeUnique, setCodeUnique] = useState('');
  const [sexe, setSexe] = useState('');
  const [showSexOptions, setShowSexOptions] = useState(false);
  const [symptome, setSymptome] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // États d'erreur
  const [especeError, setEspeceError] = useState('');
  const [sexeError, setSexeError] = useState('');
  const [symptomeError, setSymptomeError] = useState('');
  const [apiError, setApiError] = useState('');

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
      'Importer une image',
      'Choisissez une source',
      [
        {
          text: 'Galerie',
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
          text: 'Caméra',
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
        { text: 'Annuler', style: 'cancel' },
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
    setApiError('');

    // Validation des champs
    if (!especeAnimale.trim()) {
      setEspeceError("L'espèce de l'animal est obligatoire");
      valid = false;
    }

    if (!sexe) {
      setSexeError('Le sexe de l\'animal est obligatoire');
      valid = false;
    }

    if (!symptome.trim()) {
      setSymptomeError('La description des symptômes est obligatoire');
      valid = false;
    }

    if (!valid) return;

    // Vérifier le token
    if (!token) {
      Alert.alert(
        'Non connecté', 
        'Vous devez être connecté pour ajouter un animal',
        [
          {
            text: 'Se connecter',
            onPress: () => navigation.navigate('Connexion')
          },
          {
            text: 'Annuler',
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
      
      // Ajouter le code unique seulement s'il est renseigné
      if (codeUnique && codeUnique.trim()) {
        formData.append('codeUnique', codeUnique.trim());
      }
      
      // Ajouter la photo si elle existe
      if (imageFile) {
        const photoUri = Platform.OS === 'android' 
          ? imageFile.uri 
          : imageFile.uri.replace('file://', '');

        formData.append('photo', {
          uri: photoUri,
          type: imageFile.type || 'image/jpeg',
          name: imageFile.name || `photo_${Date.now()}.jpg`,
        });
      }

      console.log('Envoi vers:', `${API_URL}/mes-animaux-malades/ajouter`);
      console.log('Token:', token);

      // Envoyer la requête
      const response = await fetch(`${API_URL}/mes-animaux-malades/ajouter`, {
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
          'Succès', 
          'Animal malade enregistré avec succès',
          [
            {
              text: 'OK',
              onPress: () => {
                // Réinitialiser le formulaire
                setEspeceAnimale('');
                setCodeUnique('');
                setSexe('');
                setSymptome('');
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
          setApiError(errorMessage || 'Erreur de validation');
        } else {
          setApiError('Erreur de validation des données');
        }
      } else if (data.statut == 401) {
        setApiError('Session expirée. Veuillez vous reconnecter.');
        setTimeout(() => {
          navigation.navigate('Connexion');
        }, 2000);
      } else if (data.exception) {
        // Erreur SQL ou exception du serveur
        console.error('Erreur serveur:', data.message);
        
        // Message utilisateur simplifié
        if (data.message && data.message.includes('codeUnique')) {
          setApiError('Le code unique doit être numérique. Veuillez utiliser uniquement des chiffres.');
        } else if (data.message && data.message.includes('Duplicate entry')) {
          setApiError('Ce code unique existe déjà. Veuillez en choisir un autre.');
        } else {
          setApiError('Une erreur est survenue lors de l\'enregistrement. Veuillez vérifier vos données.');
        }
      } else {
        setApiError(data?.message || 'Une erreur est survenue');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setApiError('Erreur réseau, veuillez réessayer');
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
        
        <Text style={styles.headerTitle}>Info animal malade</Text>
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
            placeholder="Espèce de l'animal (ex: Boeuf, Vache, Veau)"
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
            placeholder="Code unique numérique (optionnel)"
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
            {sexe || "Choisissez son sexe"}
          </Text>
        </TouchableOpacity>
        {sexeError ? <Text style={styles.errorText}>{sexeError}</Text> : null}

        {showSexOptions && (
          <View style={styles.dropdown}>
            <TouchableOpacity 
              onPress={() => { 
                setSexe('Mâle'); 
                setShowSexOptions(false);
                setSexeError('');
              }}
              style={styles.dropdownItemContainer}
              disabled={loading}
            >
              <Text style={styles.dropdownItem}>Mâle</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => { 
                setSexe('Femelle'); 
                setShowSexOptions(false);
                setSexeError('');
              }}
              style={styles.dropdownItemContainer}
              disabled={loading}
            >
              <Text style={styles.dropdownItem}>Femelle</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Symptômes */}
        <TextInput
          placeholder="Décrivez les symptômes de l'animal"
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
            {imageUri ? 'Image sélectionnée ✅' : "Importer l'image de l'animal"}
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
            <Text style={styles.saveButtonText}>Enregistrer</Text>
          )}
        </TouchableOpacity>

        {/* Note informative */}
        <View style={styles.infoBox}>
          <Icon name="information" size={normalize(20)} color="#0a7b46" />
          <Text style={styles.infoText}>
            Le code unique permet d'identifier facilement votre animal.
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