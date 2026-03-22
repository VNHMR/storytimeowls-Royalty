import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions, Image } from 'react-native';
import { icons } from "../../../constants";
import Strings from "../../../services/strings";

const NoGiftsScreen = () => {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  
  return (    
    <View style={styles.container}> 
        <View style={styles.contentContainer}>
          <View style={styles.iconCircle}>
            <Image source={icons.mascot} style={styles.icon} resizeMode="contain" />
          </View>          
          <Text style={styles.subtitle}>{Strings.buyGiftScreen.NoGifts.msg}</Text>
        </View>        
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 0.7 },   
 
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#A0A0A0',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 5,
  },
  icon: { width: 32, height: 32 },
  title: { color: '#1A1A1D', fontSize: 20, fontWeight: 'bold', marginTop: 16, textAlign: 'center' },
  subtitle: { color: '#1A1A1D', fontSize: 16, fontWeight: 'bold', marginTop: 8, textAlign: 'center', paddingHorizontal: 24 },
  bottomContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#38ACFE',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: 343,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  homeIndicatorContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 100,
    backgroundColor: '#999',
    opacity: 0.6,
  },   
});

export default NoGiftsScreen; 