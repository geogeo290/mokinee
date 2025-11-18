import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Linking,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next'; // Import du hook de traduction

const { width } = Dimensions.get('window');

export function Services() {
  const [expandedSection, setExpandedSection] = useState(null);
  const navigation = useNavigation();
  const { t } = useTranslation(); // Initialisation de la traduction

  const contactInfo = [
    {
      id: 'whatsapp',
      iconFamily: 'MaterialCommunityIcons',
      iconName: 'whatsapp',
      iconColor: '#25D366',
      title: t('services.contacts.whatsapp.title'),
      content: t('services.contacts.whatsapp.content'),
      action: () => Linking.openURL('https://wa.me/237696317216'),
    },
    {
      id: 'email',
      iconFamily: 'MaterialIcons',
      iconName: 'email',
      iconColor: '#1B5E3E',
      title: t('services.contacts.email.title'),
      content: t('services.contacts.email.content'),
      action: () => Linking.openURL('mailto:contact@mokine.com'),
    },
    {
      id: 'website',
      iconFamily: 'MaterialIcons',
      iconName: 'language',
      iconColor: '#1B5E3E',
      title: t('services.contacts.website.title'),
      content: t('services.contacts.website.content'),
      action: () => Linking.openURL('https://mokine.netlify.app'),
    },
    {
      id: 'facebook',
      iconFamily: 'MaterialCommunityIcons',
      iconName: 'facebook',
      iconColor: '#1877F2',
      title: t('services.contacts.facebook.title'),
      content: t('services.contacts.facebook.content'),
      action: () => Linking.openURL('https://www.facebook.com/MokineOfficiel237?mibextid=rS40aB7S9Ucbxw6v'),
    },
    {
      id: 'linkedin',
      iconFamily: 'MaterialCommunityIcons',
      iconName: 'linkedin',
      iconColor: '#0A66C2',
      title: t('services.contacts.linkedin.title'),
      content: t('services.contacts.linkedin.content'),
      action: () => Linking.openURL('https://www.linkedin.com/company/mokinecorp/'),
    },
  ];

  const toggleSection = id => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const renderIcon = (iconFamily, iconName, iconColor) => {
    if (iconFamily === 'MaterialCommunityIcons') {
      return (
        <MaterialCommunityIcons
          name={iconName}
          size={24}
          color={iconColor}
        />
      );
    }
    return <Icon name={iconName} size={24} color={iconColor} />;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('services.title')}</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {contactInfo.map(item => (
          <View key={item.id} style={styles.contactCard}>
            <TouchableOpacity
              style={styles.contactHeader}
              onPress={() => toggleSection(item.id)}
              activeOpacity={0.7}>
              <View style={styles.contactTitleContainer}>
                {renderIcon(item.iconFamily, item.iconName, item.iconColor)}
                <Text style={styles.contactTitle}>{item.title}</Text>
              </View>
              <Icon
                name="keyboard-arrow-down"
                size={24}
                color="#666666"
                style={[
                  styles.chevron,
                  expandedSection === item.id && styles.chevronExpanded,
                ]}
              />
            </TouchableOpacity>

            {expandedSection === item.id && (
              <TouchableOpacity
                style={styles.contactContent}
                onPress={item.action}
                activeOpacity={0.7}>
                <Text style={styles.contactText}>{item.content}</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
    marginTop: width * 0.06,
    marginRight: width * 0.04,
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: '800',
    color: '#000',
    flex: 1,
    textAlign: 'center',
    marginTop: width * 0.06,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  contactTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    marginLeft: 12,
  },
  chevron: {
    transform: [{rotate: '0deg'}],
  },
  chevronExpanded: {
    transform: [{rotate: '180deg'}],
  },
  contactContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  contactText: {
    fontSize: 15,
    color: '#666666',
    paddingLeft: 36,
  },
  bottomPadding: {
    height: 20,
  },
});