import {
  ActivityIndicator,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import WrapperContainer from '../../components/WrapperContainer';
import {
  height,
  moderateScale,
  textScale,
  width,
} from '../../styles/responsiveSize';
import colors from '../../styles/colors';
import fontFamily from '../../styles/fontFamily';

const SplashScreen = () => {
  const image = '../../assets/images/jamRacklogo.png';
  return (
    <WrapperContainer>
      <View style={styles.container}>
        <StatusBar hidden />
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Image
            source={require(image)}
            resizeMode="cover"
            style={{width: width * 0.9, height: 120}}
          />
        </View>
      </View>
    </WrapperContainer>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  jamColor: {
    color: colors.whiteColor,
    fontFamily: fontFamily.bold,
    fontSize: textScale(42),
    marginLeft: moderateScale(8),
  },
});
