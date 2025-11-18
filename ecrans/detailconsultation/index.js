// screens/DetailConsultation.js
import { useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Share,
  Platform,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useUserStore } from '../../store';
import { useTranslation } from 'react-i18next';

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

export function DetailConsultation() {
  const navigation = useNavigation();
  const route = useRoute();
  const { consultation } = route.params;
  const user = useUserStore((state) => state.user);
  const { t } = useTranslation();

  // Vérifier si l'utilisateur est un vétérinaire ou un éleveur
  const isVeterinaire = user?.statut === 'veterinaire';
  const isEleveur = user?.statut === 'eleveur';

  // Fonction pour partager les détails de la consultation
  const handleShare = async () => {
    try {
      const eleveurInfo = consultation.eleveur 
        ? `${t('detailConsultation.shareBreeder')}: ${consultation.eleveur.nom} ${consultation.eleveur.prenom || ''}\n${consultation.eleveur.telephone ? `${t('detailConsultation.shareTel')}: ${consultation.eleveur.telephone}\n` : ''}`
        : '';
      
      const vetInfo = consultation.veterinaire
        ? `${t('detailConsultation.shareVet')}: ${t('detailConsultation.dr')} ${consultation.veterinaire.nom} ${consultation.veterinaire.prenom || ''}\n${consultation.veterinaire.telephone ? `${t('detailConsultation.shareTel')}: ${consultation.veterinaire.telephone}\n` : ''}`
        : '';

      const message = `${t('detailConsultation.shareHeader')}\n\n` +
        `${t('detailConsultation.shareDate')}: ${formatDate(consultation.date)} ${t('detailConsultation.shareAt')} ${formatTime(consultation.date)}\n\n` +
        `${isVeterinaire ? eleveurInfo : vetInfo}\n` +
        `${t('detailConsultation.shareAnimal')}\n` +
        `${t('detailConsultation.shareSpecies')}: ${consultation.especeAnimale || t('detailConsultation.na')}\n` +
        `${consultation.sexe ? `${t('detailConsultation.shareSex')}: ${consultation.sexe === 'M' ? t('detailConsultation.shareMale') : t('detailConsultation.shareFemale')}\n` : ''}` +
        `${consultation.race ? `${t('detailConsultation.shareBreed')}: ${consultation.race}\n` : ''}` +
        `${consultation.age ? `${t('detailConsultation.shareAge')}: ${consultation.age}\n` : ''}\n` +
        `${t('detailConsultation.shareSymptoms')}\n${consultation.symptome || t('detailConsultation.shareNone')}\n\n` +
        `${consultation.diagnostic ? `${t('detailConsultation.shareDiagnosis')}\n${consultation.diagnostic}\n\n` : ''}` +
        `${t('detailConsultation.sharePrescription')}\n${consultation.prescription || t('detailConsultation.shareNone')}\n\n` +
        `${consultation.recommandations ? `${t('detailConsultation.shareRecommendations')}\n${consultation.recommandations}\n\n` : ''}` +
        `${consultation.id ? `${t('detailConsultation.shareRef')}: #${consultation.id}` : ''}`;

      await Share.share({
        message: message,
        title: t('detailConsultation.shareTitle')
      });
    } catch (error) {
      console.error('Erreur lors du partage:', error);
      Alert.alert(t('detailConsultation.shareError'), t('detailConsultation.shareErrorMessage'));
    }
  };

  // Fonction pour formater la date complète
  const formatDateComplete = (dateString) => {
    if (!dateString) return t('detailConsultation.na');
    
    try {
      const date = new Date(dateString);
      const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      };
      return date.toLocaleDateString('fr-FR', options);
    } catch (error) {
      return t('detailConsultation.na');
    }
  };

  // Fonction pour formater juste la date
  const formatDate = (dateString) => {
    if (!dateString) return t('detailConsultation.na');
    
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return t('detailConsultation.na');
    }
  };

  // Fonction pour formater l'heure
  const formatTime = (dateString) => {
    if (!dateString) return t('detailConsultation.na');
    
    try {
      const date = new Date(dateString);
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${hours}h${minutes}`;
    } catch (error) {
      return t('detailConsultation.na');
    }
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
        <Text style={styles.headerTitle}>{t('detailConsultation.headerTitle')}</Text>
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={handleShare}
          activeOpacity={0.8}
        >
          <Icon 
            name="share" 
            size={isTinyDevice ? 20 : isTablet ? 28 : 24} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Badge de date */}
        <View style={styles.dateBadge}>
          <Icon name="event" size={normalize(20)} color="#2e7d32" />
          <Text style={styles.dateText}>
            {formatDateComplete(consultation.date)}
          </Text>
        </View>

        {/* Informations éleveur (visible pour vétérinaire uniquement) */}
        {isVeterinaire && consultation.eleveur && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="person" size={normalize(24)} color="#2e7d32" />
              <Text style={styles.sectionTitle}>{t('detailConsultation.breederInfo')}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{t('detailConsultation.fullName')}</Text>
              <Text style={styles.infoValue} numberOfLines={2}>
                {consultation.eleveur.nom} {consultation.eleveur.prenom || ''}
              </Text>
            </View>

            {consultation.eleveur.telephone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('detailConsultation.phone')}</Text>
                <Text style={styles.infoValue} numberOfLines={2}>
                  {consultation.eleveur.telephone}
                </Text>
              </View>
            )}

            {consultation.eleveur.email && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('detailConsultation.email')}</Text>
                <Text style={styles.infoValue} numberOfLines={2}>
                  {consultation.eleveur.email}
                </Text>
              </View>
            )}

            {consultation.eleveur.commune && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('detailConsultation.location')}</Text>
                <Text style={styles.infoValue} numberOfLines={2}>
                  {consultation.eleveur.commune}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Informations vétérinaire (visible pour éleveur uniquement) */}
        {isEleveur && consultation.veterinaire && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="medical-services" size={normalize(24)} color="#2e7d32" />
              <Text style={styles.sectionTitle}>{t('detailConsultation.consultingVet')}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{t('detailConsultation.doctor')}</Text>
              <Text style={styles.infoValue} numberOfLines={2}>
                {t('detailConsultation.dr')} {consultation.veterinaire.nom} {consultation.veterinaire.prenom || ''}
              </Text>
            </View>

            {consultation.veterinaire.telephone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('detailConsultation.phone')}</Text>
                <View style={styles.phoneContainer}>
                  <Text style={styles.infoValue}>
                    {consultation.veterinaire.telephone}
                  </Text>
                </View>
              </View>
            )}

            {consultation.veterinaire.email && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('detailConsultation.email')}</Text>
                <View style={styles.phoneContainer}>
                  <Text style={styles.infoValue} numberOfLines={1}>
                    {consultation.veterinaire.email}
                  </Text>
                </View>
              </View>
            )}

            {consultation.veterinaire.specialite && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('detailConsultation.specialty')}</Text>
                <View style={styles.phoneContainer}>
                  <Icon name="verified" size={normalize(16)} color="#2e7d32" />
                  <Text style={styles.infoValue} numberOfLines={2}>
                    {consultation.veterinaire.specialite}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Informations de l'animal */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Icon name="pets" size={normalize(24)} color="#ff9800" />
            <Text style={styles.sectionTitle}>{t('detailConsultation.animalInfo')}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t('detailConsultation.species')}</Text>
            <Text style={styles.infoValue} numberOfLines={2}>
              {consultation.especeAnimale || t('detailConsultation.notSpecified')}
            </Text>
          </View>

          {consultation.sexe && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{t('detailConsultation.sex')}</Text>
              <View style={styles.sexeBadge}>
                <Icon 
                  name={consultation.sexe === 'M' ? 'male' : 'female'} 
                  size={normalize(16)} 
                  color={consultation.sexe === 'M' ? '#2e7d32' : '#e91e63'} 
                />
                <Text style={[
                  styles.sexeText,
                  { color: consultation.sexe === 'M' ? '#2e7d32' : '#e91e63' }
                ]}>
                  {consultation.sexe === 'M' ? t('detailConsultation.male') : t('detailConsultation.female')}
                </Text>
              </View>
            </View>
          )}

          {consultation.race && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{t('detailConsultation.breed')}</Text>
              <Text style={styles.infoValue} numberOfLines={2}>
                {consultation.race}
              </Text>
            </View>
          )}

          {consultation.age && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{t('detailConsultation.age')}</Text>
              <Text style={styles.infoValue}>
                {consultation.age}
              </Text>
            </View>
          )}
        </View>

        {/* Symptômes */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Icon name="healing" size={normalize(24)} color="#d32f2f" />
            <Text style={styles.sectionTitle}>{t('detailConsultation.observedSymptoms')}</Text>
          </View>
          
          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>
              {consultation.symptome || t('detailConsultation.noSymptoms')}
            </Text>
          </View>
        </View>

        {/* Diagnostic (si disponible) */}
        {consultation.diagnostic && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="assignment" size={normalize(24)} color="#f57c00" />
              <Text style={styles.sectionTitle}>{t('detailConsultation.diagnosis')}</Text>
            </View>
            
            <View style={[styles.descriptionBox, { borderLeftColor: '#f57c00', backgroundColor: '#fff8f0' }]}>
              <Text style={styles.descriptionText}>
                {consultation.diagnostic}
              </Text>
            </View>
          </View>
        )}

        {/* Prescription */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Icon name="local-hospital" size={normalize(24)} color="#2e7d32" />
            <Text style={styles.sectionTitle}>{t('detailConsultation.medicalPrescription')}</Text>
          </View>
          
          <View style={styles.prescriptionBox}>
            <Text style={styles.descriptionText}>
              {consultation.prescription || t('detailConsultation.noPrescription')}
            </Text>
          </View>
        </View>

        {/* Recommandations (si disponible) */}
        {consultation.recommandations && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Icon name="lightbulb" size={normalize(24)} color="#2e7d32" />
              <Text style={styles.sectionTitle}>{t('detailConsultation.recommendations')}</Text>
            </View>
            
            <View style={[styles.descriptionBox, { borderLeftColor: '#2e7d32', backgroundColor: '#f9f5fc' }]}>
              <Text style={styles.descriptionText}>
                {consultation.recommandations}
              </Text>
            </View>
          </View>
        )}

        {/* Informations supplémentaires */}
        <View style={styles.metaCard}>
          <View style={styles.metaRow}>
            <Icon name="calendar-today" size={normalize(18)} color="#666" />
            <View style={styles.metaContent}>
              <Text style={styles.metaLabel}>{t('detailConsultation.consultationDate')}</Text>
              <Text style={styles.metaValue}>{formatDate(consultation.date)}</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Icon name="access-time" size={normalize(18)} color="#666" />
            <View style={styles.metaContent}>
              <Text style={styles.metaLabel}>{t('detailConsultation.time')}</Text>
              <Text style={styles.metaValue}>{formatTime(consultation.date)}</Text>
            </View>
          </View>
        </View>

        {/* Note pour l'éleveur */}
        {isEleveur && (
          <View style={styles.infoBox}>
            <Icon name="info" size={normalize(20)} color="#2e7d32" />
            <Text style={styles.infoBoxText}>
              {t('detailConsultation.breederNote')}
            </Text>
          </View>
        )}

        <View style={styles.bottomPadding} />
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
  shareButton: {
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
  content: {
    flex: 1,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f5e9',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2e7d32',
  },
  dateText: {
    fontSize: normalize(14),
    color: '#2e7d32',
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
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
    fontSize: normalize(16),
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  infoLabel: {
    fontSize: normalize(14),
    color: '#666',
    fontWeight: '500',
    width: '40%',
  },
  infoValue: {
    fontSize: normalize(14),
    color: '#333',
    fontWeight: '600',
    width: '60%',
    textAlign: 'right',
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  sexeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  sexeText: {
    fontSize: normalize(13),
    fontWeight: '600',
  },
  descriptionBox: {
    backgroundColor: '#fff9f9',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#d32f2f',
  },
  prescriptionBox: {
    backgroundColor: '#f0f7ff',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2e7d32',
  },
  descriptionText: {
    fontSize: normalize(14),
    color: '#333',
    lineHeight: normalize(22),
  },
  metaCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  metaContent: {
    marginLeft: 12,
    flex: 1,
  },
  metaLabel: {
    fontSize: normalize(12),
    color: '#999',
    marginBottom: 2,
  },
  metaValue: {
    fontSize: normalize(14),
    color: '#333',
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
    borderLeftColor: '#2e7d32',
  },
  infoBoxText: {
    fontSize: normalize(13),
    color: '#2e7d32',
    marginLeft: 8,
    flex: 1,
    lineHeight: normalize(20),
  },
  bottomPadding: {
    height: 30,
  },
});