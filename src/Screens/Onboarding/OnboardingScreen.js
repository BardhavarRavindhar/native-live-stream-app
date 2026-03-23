import React from 'react';
import {
  SafeAreaView,
  Image,
  StyleSheet,
  FlatList,
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import colors from '../../styles/colors';
import {
  moderateScale,
  moderateScaleVertical,
  textScale,
} from '../../styles/responsiveSize';
import Icon from 'react-native-vector-icons/Ionicons';
import fontFamily from '../../styles/fontFamily';
import AsyncStorage from '@react-native-async-storage/async-storage';
const {width, height} = Dimensions.get('window');

const slides = [
  {
    id: '1',
    image: require('../../assets/images/Image1.png'),
    title: 'Introduction',
    subtitle:
      'Description Description Description Description Description Description',
  },
  {
    id: '2',
    image: require('../../assets/images/Image2.png'),
    title: 'Introduction',
    subtitle:
      'Description Description Description Description Description Description',
  },
  {
    id: '3',
    image: require('../../assets/images/Image3.png'),
    title: 'Introduction',
    subtitle:
      'Description Description Description Description Description Description',
  },
];

const Slide = ({item}) => {
  return (
    <View style={{alignItems: 'center'}}>
      <Image
        source={item?.image}
        style={{height: '62%', width, resizeMode: 'contain'}}
      />
      <View>
        <Text style={styles.title}>{item?.title}</Text>
        <Text style={styles.subtitle}>{item?.subtitle}</Text>
      </View>
    </View>
  );
};

const OnboardingScreen = ({navigation}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = React.useState(0);
  const ref = React.useRef();
  const updateCurrentSlideIndex = e => {
    const contentOffsetX = e.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / width);
    setCurrentSlideIndex(currentIndex);
  };

  const goToNextSlide = () => {
    const nextSlideIndex = currentSlideIndex + 1;
    if (nextSlideIndex != slides.length) {
      const offset = nextSlideIndex * width;
      ref?.current.scrollToOffset({offset});
      setCurrentSlideIndex(currentSlideIndex + 1);
    } else {
      let data = {
        value: true,
      };
      AsyncStorage.setItem('alreadyLaunched', JSON.stringify(data));
      navigation.navigate('login');
    }
  };

  const skip = () => {
    // const lastSlideIndex = slides.length - 1;
    // const offset = lastSlideIndex * width;
    // ref?.current.scrollToOffset({offset});
    // setCurrentSlideIndex(lastSlideIndex);
    let data = {
      value: true,
    };
    AsyncStorage.setItem('alreadyLaunched', JSON.stringify(data));
    navigation.navigate('login');
  };

  const Header = () => {
    return (
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          padding: moderateScale(20),
        }}>
        <TouchableOpacity onPress={skip}>
          <Text
            style={{
              color: colors.whiteColor,
              fontFamily: fontFamily.medium,
              fontSize: textScale(17),
              //   padding: moderateScale(20),
            }}>
            Skip
          </Text>
        </TouchableOpacity>
      </View>
    );
  };
  const Footer = () => {
    return (
      <View
        style={{
          // height: height * 0.13,
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          marginBottom:
            Platform.OS === 'ios'
              ? moderateScaleVertical(20)
              : moderateScaleVertical(30),
        }}>
        {/* Indicator container */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              marginTop: 20,
            }}>
            {/* Render indicator */}
            {slides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  currentSlideIndex == index && {
                    backgroundColor: colors.whiteColor,
                    width: 25,
                  },
                ]}
              />
            ))}
          </View>
          <TouchableOpacity onPress={goToNextSlide}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginTop: 20,
              }}>
              <View
                style={{
                  width: moderateScale(55),
                  height: moderateScale(55),
                  borderRadius: moderateScale(55) / 2,
                  backgroundColor: colors.whiteColor,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Icon
                  name="arrow-forward"
                  color={colors.blackColor}
                  size={25}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>
        {/* Render buttons */}
        {/* <View style={{marginBottom: 20}}>
          {currentSlideIndex == slides.length - 1 ? (
            <View style={{height: 50}}>
              <TouchableOpacity
                style={styles.btn}
                onPress={() => navigation.replace('comp')}>
                <Text style={{fontWeight: 'bold', fontSize: 15}}>
                  GET STARTED
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{flexDirection: 'row'}}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.btn,
                  {
                    borderColor: COLORS.white,
                    borderWidth: 1,
                    backgroundColor: 'transparent',
                  },
                ]}
                onPress={skip}>
                <Text
                  style={{
                    fontWeight: 'bold',
                    fontSize: 15,
                    color: COLORS.white,
                  }}>
                  SKIP
                </Text>
              </TouchableOpacity>
              <View style={{width: 15}} />
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={goToNextSlide}
                style={styles.btn}>
                <Text
                  style={{
                    fontWeight: 'bold',
                    fontSize: 15,
                  }}>
                  NEXT
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View> */}
      </View>
    );
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: colors.themeColor}}>
      <StatusBar backgroundColor={colors.themeColor} />
      <Header />
      <FlatList
        ref={ref}
        onMomentumScrollEnd={updateCurrentSlideIndex}
        contentContainerStyle={{height: height * 0.7}}
        showsHorizontalScrollIndicator={false}
        horizontal
        data={slides}
        pagingEnabled
        renderItem={({item}) => <Slide item={item} />}
      />
      <Footer />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    color: colors.whiteColor,
    fontSize: textScale(15),
    fontFamily: fontFamily.regular,
    marginTop: 10,
    width: width * 0.85,
    textAlign: 'center',
    lineHeight: 23,
  },
  title: {
    color: colors.whiteColor,
    fontSize: textScale(22),
    fontFamily: fontFamily.semiBold,
    marginTop: 20,
    textAlign: 'center',
  },
  image: {
    height: '100%',
    width: '100%',
    resizeMode: 'contain',
  },
  indicator: {
    height: 6,
    width: 6,
    borderRadius: 6 / 2,
    backgroundColor: 'grey',
    marginHorizontal: 3,
  },
  btn: {
    flex: 1,
    height: 50,
    borderRadius: 5,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
export default OnboardingScreen;
