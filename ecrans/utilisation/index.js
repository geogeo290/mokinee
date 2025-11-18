import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

export function Utilisation() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [expandedSection, setExpandedSection] = useState(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const guideSteps = [
    {
      id: 'step1',
      icon: 'tag',
      iconType: 'MaterialCommunityIcons',
      title: t('guide.steps.step1.title'),
      description: t('guide.steps.step1.description'),
      
    },
    {
      id: 'step2',
      icon: 'wifi',
      iconType: 'MaterialIcons',
      title: t('guide.steps.step2.title'),
      description: t('guide.steps.step2.description'),
      
    },
    {
      id: 'step3',
      icon: 'eye',
      iconType: 'MaterialCommunityIcons',
      title: t('guide.steps.step3.title'),
      description: t('guide.steps.step3.description'),
     
      
    },
    {
      id: 'step4',
      icon: 'notifications-active',
      iconType: 'MaterialIcons',
      title: t('guide.steps.step4.title'),
      description: t('guide.steps.step4.description'),
     
    },
    {
      id: 'step5',
      icon: 'map',
      iconType: 'MaterialIcons',
      title: t('guide.steps.step5.title'),
      description: t('guide.steps.step5.description'),
      
    },
  ];

  const healthParameters = [
    {
      icon: 'thermometer',
      iconType: 'MaterialCommunityIcons',
      name: t('guide.parameters.temperature.name'),
      normal: t('guide.parameters.temperature.normal'),
      alert: t('guide.parameters.temperature.alert'),
      color: '#FF9800'
    },
    {
      icon: 'heart-pulse',
      iconType: 'MaterialCommunityIcons',
      name: t('guide.parameters.heartRate.name'),
      normal: t('guide.parameters.heartRate.normal'),
      alert: t('guide.parameters.heartRate.alert'),
      color: '#F44336'
    },
    {
      icon: 'food-apple',
      iconType: 'MaterialCommunityIcons',
      name: t('guide.parameters.rumination.name'),
      normal: t('guide.parameters.rumination.normal'),
      alert: t('guide.parameters.rumination.alert'),
      color: '#9C27B0'
    },
  ];

  const tips = [
    {
      icon: 'lightbulb',
      title: t('guide.tips.tip1.title'),
      description: t('guide.tips.tip1.description'),
    },
    {
      icon: 'battery-charging',
      title: t('guide.tips.tip2.title'),
      description: t('guide.tips.tip2.description'),
    },
    
    {
      icon: 'phone-in-talk',
      title: t('guide.tips.tip4.title'),
      description: t('guide.tips.tip4.description'),
    },
  ];

  const renderIcon = (iconName, iconType, color) => {
    if (iconType === 'MaterialCommunityIcons') {
      return <MaterialCommunityIcons name={iconName} size={24} color={color} />;
    }
    return <MaterialIcons name={iconName} size={24} color={color} />;
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#fff" />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#0a7b46" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('guide.title')}</Text>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Introduction */}
          <View style={styles.introSection}>
            <MaterialCommunityIcons name="cow" size={48} color="#1e7c21" />
            <Text style={styles.introTitle}>{t('guide.intro.title')}</Text>
            <Text style={styles.introText}>{t('guide.intro.description')}</Text>
          </View>

          {/* Steps Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="list" size={24} color="#1e7c21" />
              <Text style={styles.sectionTitle}>{t('guide.sections.steps')}</Text>
            </View>

            {guideSteps.map((step, index) => (
              <View key={step.id} style={styles.stepContainer}>
                <TouchableOpacity 
                  style={styles.stepHeader}
                  onPress={() => toggleSection(step.id)}
                >
                  
                  <View style={[styles.stepIconContainer, { backgroundColor: `${expandedSection === step.id ? '#1e7c21' : '#E8F5E9'}` }]}>
                    {renderIcon(step.icon, step.iconType, expandedSection === step.id ? '#fff' : '#1e7c21')}
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepDescription}>{step.description}</Text>
                  </View>
                  <MaterialIcons 
                    name={expandedSection === step.id ? "expand-less" : "expand-more"} 
                    size={24} 
                    color="#666" 
                  />
                </TouchableOpacity>

                
              </View>
            ))}
          </View>

          {/* Health Parameters Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="health-and-safety" size={24} color="#1e7c21" />
              <Text style={styles.sectionTitle}>{t('guide.sections.parameters')}</Text>
            </View>

            <View style={styles.parametersContainer}>
              {healthParameters.map((param, index) => (
                <View key={index} style={styles.parameterCard}>
                  <View style={[styles.parameterIcon, { backgroundColor: `${param.color}20` }]}>
                    {renderIcon(param.icon, param.iconType, param.color)}
                  </View>
                  <Text style={styles.parameterName}>{param.name}</Text>
                  <View style={styles.parameterInfo}>
                    <View style={styles.infoRow}>
                      <MaterialIcons name="check-circle" size={16} color="#4CAF50" />
                      <Text style={styles.infoLabel}>{t('guide.parameters.normalLabel')}:</Text>
                    </View>
                    <Text style={styles.infoValue}>{param.normal}</Text>
                  </View>
                  <View style={styles.parameterInfo}>
                    <View style={styles.infoRow}>
                      <MaterialIcons name="warning" size={16} color="#F44336" />
                      <Text style={styles.infoLabel}>{t('guide.parameters.alertLabel')}:</Text>
                    </View>
                    <Text style={styles.infoValue}>{param.alert}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Tips Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="tips-and-updates" size={24} color="#1e7c21" />
              <Text style={styles.sectionTitle}>{t('guide.sections.tips')}</Text>
            </View>

            <View style={styles.tipsContainer}>
              {tips.map((tip, index) => (
                <View key={index} style={styles.tipCard}>
                  <View style={styles.tipIcon}>
                    <MaterialIcons name={tip.icon} size={24} color="#FF9800" />
                  </View>
                  <View style={styles.tipContent}>
                    <Text style={styles.tipTitle}>{tip.title}</Text>
                    <Text style={styles.tipDescription}>{tip.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Support Section */}
          <View style={styles.supportSection}>
            <MaterialIcons name="support-agent" size={32} color="#1e7c21" />
            <Text style={styles.supportTitle}>{t('guide.support.title')}</Text>
            <Text style={styles.supportText}>{t('guide.support.description')}</Text>
            <TouchableOpacity 
              style={styles.supportButton}
              onPress={() => navigation.navigate('services')}
            >
              <MaterialIcons name="chat" size={20} color="#fff" />
              <Text style={styles.supportButtonText}>{t('guide.support.button')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>
    </>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0a7b46',
  },
  scrollView: {
    flex: 1,
  },
  introSection: {
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e7c21',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  introText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e7c21',
    marginLeft: 8,
  },
  stepContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1e7c21',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
  },
  stepDetails: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 0,
    backgroundColor: '#F5F5F5',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  parametersContainer: {
    paddingHorizontal: 16,
  },
  parameterCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  parameterIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  parameterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  parameterInfo: {
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 6,
  },
  infoValue: {
    fontSize: 14,
    color: '#000',
    marginLeft: 22,
  },
  tipsContainer: {
    paddingHorizontal: 16,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#fff',
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  supportSection: {
    backgroundColor: '#fff',
    marginTop: 24,
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  supportTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e7c21',
    marginTop: 12,
    marginBottom: 8,
  },
  supportText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e7c21',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  supportButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 32,
  },
});