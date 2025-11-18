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

export function Consultation() {
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useTranslation();
  const { animal } = route.params;
  
  const token = useUserStore((state) => state.token);
  const [loading, setLoading] = useState(false);

  // États pour les champs du formulaire
  const [formData, setFormData] = useState({
    especeAnimale: animal?.especeAnimale || '',
    sexe: animal?.sexe || '',
    symptome: animal?.symptome || '',
    prescription: '',
  });

  const [errors, setErrors] = useState({});

  // Options pour les sélections
  const optionsSexe = ['M', 'F'];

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
      newErrors.especeAnimale = t('consultation.especeError');
    }

    if (!formData.symptome.trim()) {
      newErrors.symptome = t('consultation.symptomsError');
    }

    if (!formData.prescription.trim()) {
      newErrors.prescription = t('consultation.prescriptionError');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Fonction pour soumettre le formulaire
  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert(
        t('consultation.alertErrorTitle'), 
        t('consultation.alertErrorMessage')
      );
      return;
    }

    Alert.alert(
      t('consultation.alertConfirmTitle'),
      t('consultation.alertConfirmMessage'),
      [
        {
          text: t('consultation.alertConfirmCancel'),
          style: 'cancel'
        },
        {
          text: t('consultation.alertConfirmButton'),
          onPress: async () => {
            try {
              setLoading(true);

              const requestBody = {
                eleveurId: animal.eleveur_id,
                especeAnimale: formData.especeAnimale,
                sexe: formData.sexe,
                symptome: formData.symptome,
                prescription: formData.prescription,
              };

              console.log('Envoi des données:', requestBody);

              const response = await fetch(`${API_URL}/consultation/store`, {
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

              if (data.success || response.status === 201) {
                Alert.alert(
                  t('consultation.alertSuccessTitle'), 
                  t('consultation.alertSuccessMessage'),
                  [
                    {
                      text: t('consultation.alertSuccessButton'),
                      onPress: () => navigation.goBack()
                    }
                  ]
                );
              } else if (response.status === 403) {
                Alert.alert(
                  t('consultation.alertErrorTitle'), 
                  data.message || t('consultation.errorPermission')
                );
              } else if (data.status === 422) {
                // Erreurs de validation
                const errorMessages = Object.values(data.errors).flat().join('\n');
                Alert.alert(t('consultation.errorValidation'), errorMessages);
              } else {
                Alert.alert(
                  t('consultation.alertErrorTitle'), 
                  data.message || t('consultation.errorGeneral')
                );
              }
            } catch (error) {
              console.error('Erreur:', error);
              Alert.alert(
                t('consultation.alertErrorTitle'), 
                t('consultation.errorNetwork')
              );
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
        <Text style={styles.headerTitle}>{t('consultation.headerTitle')}</Text>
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
                <Text style={styles.infoTitle}>{t('consultation.breederSectionTitle')}</Text>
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
              <Text style={styles.sectionTitle}>{t('consultation.animalSectionTitle')}</Text>
            </View>

            {/* Espèce animale */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {t('consultation.especeLabel')} <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, errors.especeAnimale && styles.inputError]}
                value={formData.especeAnimale}
                onChangeText={(text) => updateField('especeAnimale', text)}
                placeholder={t('consultation.especePlaceholder')}
                placeholderTextColor="#999"
              />
              {errors.especeAnimale && (
                <Text style={styles.errorText}>{errors.especeAnimale}</Text>
              )}
            </View>

            {/* Sexe */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('consultation.sexeLabel')}</Text>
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
                      {option === 'M' ? t('consultation.sexeMale') : t('consultation.sexeFemelle')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Symptômes */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="healing" size={normalize(24)} color="#d32f2f" />
              <Text style={styles.sectionTitle}>{t('consultation.symptomsSectionTitle')}</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {t('consultation.symptomsLabel')} <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.textArea, 
                  errors.symptome && styles.inputError
                ]}
                value={formData.symptome}
                onChangeText={(text) => updateField('symptome', text)}
                placeholder={t('consultation.symptomsPlaceholder')}
                placeholderTextColor="#999"
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
              {errors.symptome && (
                <Text style={styles.errorText}>{errors.symptome}</Text>
              )}
            </View>
          </View>

          {/* Prescription */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="local-hospital" size={normalize(24)} color="#2e7d32" />
              <Text style={styles.sectionTitle}>{t('consultation.prescriptionSectionTitle')}</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {t('consultation.prescriptionLabel')} <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[
                  styles.textArea, 
                  errors.prescription && styles.inputError
                ]}
                value={formData.prescription}
                onChangeText={(text) => updateField('prescription', text)}
                placeholder={t('consultation.prescriptionPlaceholder')}
                placeholderTextColor="#999"
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              {errors.prescription && (
                <Text style={styles.errorText}>{errors.prescription}</Text>
              )}
            </View>
          </View>

          {/* Note d'information */}
          <View style={styles.infoBox}>
            <Icon name="info" size={normalize(20)} color="#2e7d32" />
            <Text style={styles.infoBoxText}>
              {t('consultation.infoBoxText')}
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
                <Text style={styles.submitButtonText}>{t('consultation.submitButton')}</Text>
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
    minHeight: 120,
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
  radioButtonSelected: {
    // Style optionnel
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
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#e3f2fd',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2e7d32',
  },
  infoBoxText: {
    fontSize: normalize(13),
    color: '#2e7d32',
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