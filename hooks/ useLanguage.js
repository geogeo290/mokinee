// hooks/useLanguage.js
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useLanguage = () => {
  const { t, i18n } = useTranslation();

  // Changer la langue
  const changeLanguage = async (languageCode) => {
    try {
      await i18n.changeLanguage(languageCode);
      await AsyncStorage.setItem('user-language', languageCode);
      return true;
    } catch (error) {
      console.error('Error changing language:', error);
      return false;
    }
  };

  // Obtenir la langue courante
  const getCurrentLanguage = () => {
    return i18n.language;
  };

  // Obtenir les langues disponibles
  const availableLanguages = [
    { code: 'fr', name: 'Français', flag: 'https://flagcdn.com/w20/fr.png' },
    { code: 'en', name: 'English', flag: 'https://flagcdn.com/w20/gb.png' },
    { code: 'ff', name: 'Fulfuldé', flag: 'https://flagcdn.com/w20/cm.png' },
    { code: 'pcm', name: 'Pidgin', flag: 'https://flagcdn.com/w20/cm.png' },
  ];

  // Traduire avec interpolation
  const translate = (key, options = {}) => {
    return t(key, options);
  };

  return {
    t: translate,
    changeLanguage,
    getCurrentLanguage,
    availableLanguages,
    currentLanguage: i18n.language,
  };
};

// Exemple d'utilisation dans un composant:
/*
import { useLanguage } from '../hooks/useLanguage';

function MonComposant() {
  const { t, changeLanguage, currentLanguage } = useLanguage();

  return (
    <View>
      <Text>{t('common.welcome')}</Text>
      <Button 
        title="Changer en anglais" 
        onPress={() => changeLanguage('en')} 
      />
      <Text>Langue actuelle: {currentLanguage}</Text>
    </View>
  );
}
*/