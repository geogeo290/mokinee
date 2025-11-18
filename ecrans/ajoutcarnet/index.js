// screens/veterinaire/AjoutCarnetMedical.js
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ScrollView,
  TextInput,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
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

export function Ajoutcarnet() {
  const navigation = useNavigation();
  const route = useRoute();
  const { animal } = route.params;
  
  const token = useUserStore((state) => state.token);
  const [loading, setLoading] = useState(false);

  // États pour les champs du formulaire (pré-remplis avec les données de l'animal)
  const [formData, setFormData] = useState({
    especeAnimale: animal?.especeAnimale || '',
    sexe: animal?.sexe || '',
    age: animal?.age || '',
    poids: animal?.poids || '',
    taille: animal?.taille || '',
    symptome: '',
    maladie: '',
    traitementPrescrit: '',
    evolution: '',
    etatGuerison: '',
  });

  const [errors, setErrors] = useState({});

  // Options pour les sélections
  const optionsSexe = ['M', 'F'];
  const optionsEtatGuerison = ['En cours', 'Guéri', 'En observation', 'Chronique'];

  // Fonction pour mettre à jour un champ
  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Effacer l'erreur du champ modifié
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Validation du formulaire
  const validateForm = () => {
    const newErrors = {};

    if (!formData.especeAnimale.trim()) {
      newErrors.especeAnimale = 'L\'espèce animale est requise';
    }

    if (!formData.symptome.trim()) {
      newErrors.symptome = 'Les symptômes sont requis';
    }

    if (!formData.traitementPrescrit.trim()) {
      newErrors.traitementPrescrit = 'Le traitement prescrit est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Fonction pour soumettre le formulaire
  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    Alert.alert(
      'Confirmer l\'ajout',
      'Voulez-vous vraiment ajouter cette ligne au carnet médical ?',
      [
        {
          text: 'Annuler',
          style: 'cancel'
        },
        {
          text: 'Confirmer',
          onPress: async () => {
            try {
              setLoading(true);

              const requestBody = {
                eleveurId: animal.eleveur_id,
                especeAnimale: formData.especeAnimale,
                sexe: formData.sexe,
                age: formData.age,
                symptome: formData.symptome,
                maladie: formData.maladie,
                traitementPrescrit: formData.traitementPrescrit,
                evolution: formData.evolution,
                etatGuerison: formData.etatGuerison,
              };

              console.log('Envoi des données:', requestBody);

              const response = await fetch(`${API_URL}/carnet-medical/ajouter`, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Accept': 'application/json',
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
              });

              const data = await response.json();
              console.log('Réponse:', data);

              if (data.statut === 200 || response.status === 201) {
                Alert.alert(
                  'Succès', 
                  'Carnet médical ajouté avec succès',
                  [
                    {
                      text: 'OK',
                      onPress: () => navigation.goBack()
                    }
                  ]
                );
              } else if (response.status === 403 || data.statut === 403) {
                Alert.alert('Erreur', data.message || 'Vous n\'avez pas l\'autorisation');
              } else if (data.statut === 422) {
                // Erreurs de validation
                const errorMessages = Object.values(data.errors).flat().join('\n');
                Alert.alert('Erreur de validation', errorMessages);
              } else {
                Alert.alert('Erreur', data.message || 'Impossible d\'ajouter au carnet médical');
              }
            } catch (error) {
              console.error('Erreur:', error);
              Alert.alert('Erreur', 'Erreur réseau, veuillez réessayer');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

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
        <Text style={styles.headerTitle}>Ajouter au carnet médical</Text>
        <View style={styles.placeholder} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Informations éleveur */}
          {animal.eleveur && (
            <View style={styles.infoCard}>
              <View style={styles.infoHeader}>
                <Icon name="person" size={normalize(24)} color="#2e7d32" />
                <Text style={styles.infoTitle}>Éleveur</Text>
              </View>
              <Text style={styles.infoText}>
                {animal.eleveur.nom} {animal.eleveur.prenom || ''}
              </Text>
              {animal.eleveur.telephone && (
                <Text style={styles.infoSubText}>
                  <Icon name="phone" size={normalize(14)} color="#666" /> {animal.eleveur.telephone}
                </Text>
              )}
            </View>
          )}

          {/* Informations de l'animal */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="pets" size={normalize(24)} color="#2e7d32" />
              <Text style={styles.sectionTitle}>Informations de l'animal</Text>
            </View>

            {/* Espèce animale */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Espèce animale <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.especeAnimale && styles.inputError]}
                value={formData.especeAnimale}
                onChangeText={(text) => updateField('especeAnimale', text)}
                placeholder="Ex: Bovin, Ovin, Caprin..."
                placeholderTextColor="#999"
              />
              {errors.especeAnimale && (
                <Text style={styles.errorText}>{errors.especeAnimale}</Text>
              )}
            </View>

            {/* Sexe */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Sexe</Text>
              <View style={styles.radioGroup}>
                {optionsSexe.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.radioButton,
                      formData.sexe === option && styles.radioButtonSelected
                    ]}
                    onPress={() => updateField('sexe', option)}
                  >
                    <View style={styles.radioCircle}>
                      {formData.sexe === option && (
                        <View style={styles.radioCircleSelected} />
                      )}
                    </View>
                    <Text style={styles.radioLabel}>
                      {option === 'M' ? 'Mâle' : 'Femelle'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Âge */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Âge</Text>
              <TextInput
                style={styles.input}
                value={formData.age}
                onChangeText={(text) => updateField('age', text)}
                placeholder="Ex: 2 ans, 6 mois..."
                placeholderTextColor="#999"
              />
            </View>

            {/* Poids */}
            {formData.poids && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Poids</Text>
                <TextInput
                  style={styles.input}
                  value={formData.poids}
                  onChangeText={(text) => updateField('poids', text)}
                  placeholder="Ex: 250 kg"
                  placeholderTextColor="#999"
                  editable={false}
                />
              </View>
            )}

            {/* Taille */}
            {formData.taille && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Taille</Text>
                <TextInput
                  style={styles.input}
                  value={formData.taille}
                  onChangeText={(text) => updateField('taille', text)}
                  placeholder="Ex: 1,70m"
                  placeholderTextColor="#999"
                  editable={false}
                />
              </View>
            )}
          </View>

          {/* Diagnostic */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="healing" size={normalize(24)} color="#d32f2f" />
              <Text style={styles.sectionTitle}>Diagnostic</Text>
            </View>

            {/* Symptômes */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Symptômes observés <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.textArea, 
                  errors.symptome && styles.inputError
                ]}
                value={formData.symptome}
                onChangeText={(text) => updateField('symptome', text)}
                placeholder="Décrivez les symptômes observés..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              {errors.symptome && (
                <Text style={styles.errorText}>{errors.symptome}</Text>
              )}
            </View>

            {/* Maladie diagnostiquée */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Maladie diagnostiquée</Text>
              <TextInput
                style={styles.textArea}
                value={formData.maladie}
                onChangeText={(text) => updateField('maladie', text)}
                placeholder="Nom de la maladie ou affection..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Traitement */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="local-hospital" size={normalize(24)} color="#2e7d32" />
              <Text style={styles.sectionTitle}>Traitement</Text>
            </View>

            {/* Traitement prescrit */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Traitement prescrit <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.textArea, 
                  errors.traitementPrescrit && styles.inputError
                ]}
                value={formData.traitementPrescrit}
                onChangeText={(text) => updateField('traitementPrescrit', text)}
                placeholder="Médicaments, posologie, durée du traitement..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
              {errors.traitementPrescrit && (
                <Text style={styles.errorText}>{errors.traitementPrescrit}</Text>
              )}
            </View>
          </View>

          {/* Suivi */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="timeline" size={normalize(24)} color="#ff9800" />
              <Text style={styles.sectionTitle}>Suivi de l'évolution</Text>
            </View>

            {/* Évolution */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Évolution de l'état</Text>
              <TextInput
                style={styles.textArea}
                value={formData.evolution}
                onChangeText={(text) => updateField('evolution', text)}
                placeholder="Notes sur l'évolution de l'animal..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* État de guérison */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>État de guérison</Text>
              <View style={styles.chipContainer}>
                {optionsEtatGuerison.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.chip,
                      formData.etatGuerison === option && styles.chipSelected
                    ]}
                    onPress={() => updateField('etatGuerison', option)}
                  >
                    <Text style={[
                      styles.chipText,
                      formData.etatGuerison === option && styles.chipTextSelected
                    ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Note d'information */}
          <View style={styles.infoBox}>
            <Icon name="info" size={normalize(20)} color="#2e7d32" />
            <Text style={styles.infoBoxText}>
              Cette entrée sera ajoutée au carnet médical de l'animal et sera visible par l'éleveur
            </Text>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>

        {/* Bouton de soumission */}
        <View style={styles.submitContainer}>
          <TouchableOpacity 
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Icon name="check-circle" size={normalize(24)} color="#fff" />
                <Text style={styles.submitButtonText}>Ajouter au carnet médical</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    fontSize: isTinyDevice ? normalize(16) : isSmallDevice ? normalize(17) : isTablet ? normalize(22) : normalize(18),
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  infoCard: {
    backgroundColor: '#e8f5e9',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2e7d32',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoTitle: {
    fontSize: normalize(16),
    fontWeight: 'bold',
    color: '#2e7d32',
    marginLeft: 8,
  },
  infoText: {
    fontSize: normalize(15),
    color: '#333',
    fontWeight: '600',
    marginBottom: 4,
  },
  infoSubText: {
    fontSize: normalize(13),
    color: '#666',
  },
  sectionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: normalize(18),
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#d32f2f',
  },
  input: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: normalize(14),
    color: '#333',
  },
  inputError: {
    borderColor: '#d32f2f',
    borderWidth: 2,
  },
  textArea: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: normalize(14),
    color: '#333',
    minHeight: 100,
  },
  errorText: {
    color: '#d32f2f',
    fontSize: normalize(12),
    marginTop: 4,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 16,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2e7d32',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  radioCircleSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2e7d32',
  },
  radioLabel: {
    fontSize: normalize(14),
    color: '#333',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  chipSelected: {
    backgroundColor: '#2e7d32',
    borderColor: '#2e7d32',
  },
  chipText: {
    fontSize: normalize(13),
    color: '#666',
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#e3f2fd',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#1976d2',
  },
  infoBoxText: {
    fontSize: normalize(13),
    color: '#1976d2',
    marginLeft: 8,
    flex: 1,
  },
  submitContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#2e7d32',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  submitButtonDisabled: {
    backgroundColor: '#a5d6a7',
  },
  submitButtonText: {
    fontSize: normalize(16),
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  bottomPadding: {
    height: 20,
  },
});