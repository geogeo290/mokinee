import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Dimensions,
} from 'react-native';
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next'; // Import du hook de traduction

const { width } = Dimensions.get('window');

export function Policy() {
  const navigation = useNavigation();
  const { t } = useTranslation(); // Initialisation de la traduction

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={width * 0.06} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('policy.title')}</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.introText}>
          {t('policy.intro', { appName: t('policy.appName') }).split('{{appName}}')[0]}
          <Text style={styles.bold}>{t('policy.appName')}</Text>
          {t('policy.intro', { appName: t('policy.appName') }).split('{{appName}}')[1]}
        </Text>

        {/* Section 1 */}
        <Text style={styles.sectionTitle}>{t('policy.section1.title')}</Text>
        <View style={styles.bulletList}>
          {t('policy.section1.items', { returnObjects: true }).map((item, index) => (
            <View key={index} style={styles.bulletItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Section 2 */}
        <Text style={styles.sectionTitle}>{t('policy.section2.title')}</Text>
        <Text style={styles.normalText}>{t('policy.section2.intro')}</Text>
        <View style={styles.bulletList}>
          {t('policy.section2.items', { returnObjects: true }).map((item, index) => (
            <View key={index} style={styles.bulletItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Section 3 */}
        <Text style={styles.sectionTitle}>{t('policy.section3.title')}</Text>
        <Text style={styles.normalText}>{t('policy.section3.text1')}</Text>
        <Text style={styles.normalText}>{t('policy.section3.text2')}</Text>

        {/* Section 4 */}
        <Text style={styles.sectionTitle}>{t('policy.section4.title')}</Text>
        <Text style={styles.normalText}>{t('policy.section4.text')}</Text>

        {/* Section 5 */}
        <Text style={styles.sectionTitle}>{t('policy.section5.title')}</Text>
        <Text style={styles.normalText}>{t('policy.section5.text')}</Text>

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
    paddingHorizontal: width * 0.04,
    paddingVertical: width * 0.03,
    backgroundColor: '#ffffff',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  backButton: {
    backgroundColor: "#0a7b46",
    borderRadius: 30,
    width: width * 0.1,
    height: width * 0.1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: width * 0.03,
    marginRight: width * 0.04,
  },
  headerTitle: {
    fontSize: width * 0.05,
    fontWeight: '800',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginTop: width * 0.02,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  introText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
    marginBottom: 24,
  },
  bold: {
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B5E3E',
    marginTop: 8,
    marginBottom: 12,
  },
  normalText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
    marginBottom: 12,
  },
  bulletList: {
    marginBottom: 16,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingRight: 10,
  },
  bullet: {
    fontSize: 15,
    color: '#333333',
    marginRight: 8,
    marginTop: 1,
  },
  bulletText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
  },
  bottomPadding: {
    height: 40,
  },
});