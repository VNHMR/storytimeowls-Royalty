module.exports = {
  assets: ["./assets/fonts"], // stays the same
  dependencies: {
    '@react-native-community/netinfo': {
      platforms: {
        android: {
          sourceDir: '../node_modules/@react-native-community/netinfo/android',
          packageImportPath: 'import com.reactnativecommunity.netinfo.NetInfoPackage;',
        },
      },
    },
    '@react-native-community/datetimepicker': {
      platforms: {
        android: {
          sourceDir: '../node_modules/@react-native-community/datetimepicker/android',
          packageImportPath: 'import com.reactcommunity.rndatetimepicker.RNDateTimePickerPackage;',
          packageInstance: 'new RNDateTimePickerPackage()',
        },
      },
    },
  },
};
