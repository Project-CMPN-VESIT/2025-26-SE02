import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';

/**
 * Downloads a file from a URL and opens the sharing/save dialog.
 * @param url The public URL of the file
 * @param fileName Suggested name for the file
 */
export const downloadAndShareFile = async (url: string, fileName: string) => {
  try {
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;
    
    // Check if the URL is valid
    if (!url || !url.startsWith('http')) {
      throw new Error('Invalid file URL provided');
    }

    const { uri } = await FileSystem.downloadAsync(url, fileUri);
    
    // Check if sharing is available
    const isSharingAvailable = await Sharing.isAvailableAsync();
    
    if (isSharingAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf', // Assuming PDF for certificates
        dialogTitle: `Download ${fileName}`,
        UTI: 'com.adobe.pdf',
      });
    } else {
      Alert.alert('Success', `File downloaded to: ${uri}`);
    }
  } catch (error: any) {
    console.error('downloadAndShareFile error:', error);
    Alert.alert('Download Failed', error.message || 'Could not download the file.');
  }
};
