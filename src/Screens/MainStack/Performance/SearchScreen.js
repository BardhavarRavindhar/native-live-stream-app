import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import WrapperContainer from '../../../components/WrapperContainer';
import {moderateScale, textScale, width} from '../../../styles/responsiveSize';
import Icon from 'react-native-vector-icons/Ionicons';
import colors from '../../../styles/colors';
import fontFamily from '../../../styles/fontFamily';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import TabsTop from '../../../components/TabsTop';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import axiosInstance from '../../../utils/axiosInstance';
import Loader from '../../../components/Loader';
import FastImageComp from '../../../components/FastImageComp';
import {musicUrl, personUrl} from '../../../utils/config';

const Tab = createMaterialTopTabNavigator();

const SearchScreen = () => {
  const navigation = useNavigation();
  const userData = useSelector(state => state.auth.userData);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState(null);
  const [data, setData] = useState(false);
  const imgUrl = '../../../assets/images/jamrack.png';

  const handleOnchange = text => {
    setInput(text);
    if (text !== '') {
      setLoading(true);
      const getData = setTimeout(() => {
        axiosInstance
          .get(`/content/searchFilter?name=${text}`)
          .then(response => {
            setData(response.data.data);
            setLoading(false);
          });
      }, 500);

      return () => clearTimeout(getData);
    } else {
      setData([]);
      setLoading(false);
    }
  };

  const onPressOpenDetails = id => {
    if (userData !== undefined) {
      console.log('userData?.data?._id', userData?.data?._id, id._id);

      setLoadingIndex(id._id);
      axiosInstance
        .get(
          `content/getUserCompleteDetails?userId=${userData?.data?._id}&searchId=${id?._id}`,
        )
        .then(response => {
          setLoadingIndex(null);
          // console.log('response.data.data', response.data.data);
          navigation.navigate('userdetails', {
            user: response.data.data,
            serchId: id?._id,
          });
        });
    } else {
      navigation.navigate('loginfirst');
    }
  };
  const renderItem = ({item, index}) => {
    return (
      <TouchableOpacity
        // onPress={() => }
        onPress={() => onPressOpenDetails(item)}
        activeOpacity={0.8}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: moderateScale(8),
          padding: moderateScale(8),
          backgroundColor: colors.blackColor,
        }}>
        <FastImageComp
          url={
            item?.profileUrl !== null && item?.profileUrl !== undefined
              ? item?.profileUrl
              : personUrl
          }
          imageStyle={{
            width: moderateScale(40),
            height: moderateScale(40),
            borderRadius: moderateScale(20),
            borderWidth: 1,
            borderColor: colors.themeColor,
          }}
        />

        <Text
          style={{
            fontFamily: fontFamily.medium,
            color: colors.whiteColor,
            textTransform: 'capitalize',
            fontSize: textScale(16),
            width: width * 0.7,
          }}>
          {item?.name}
        </Text>
        {loadingIndex === item._id && (
          <ActivityIndicator size={'small'} color={colors.themeColor} />
        )}
      </TouchableOpacity>
    );
  };

  const AccountScreen = () => {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.blackColor,
          padding: moderateScale(8),
        }}>
        <FlatList
          data={data}
          keyboardShouldPersistTaps="handled"
          renderItem={renderItem}
          keyExtractor={(item, index) => 'key' + index}
        />
      </View>
    );
  };

  return (
    <WrapperContainer>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: moderateScale(12),
          paddingHorizontal: moderateScale(12),
        }}>
        <TouchableOpacity onPress={() => navigation.navigate('performance')}>
          <Icon
            name="chevron-back-outline"
            color={colors.themeColor}
            size={26}
          />
        </TouchableOpacity>
        <View style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
          <View
            style={{position: 'absolute', zIndex: 10, left: moderateScale(16)}}>
            <Icon name="search" color={colors.whiteColor} size={18} />
          </View>

          <TextInput
            style={styles.input}
            autoFocus={true}
            placeholder="Search ..."
            value={input}
            placeholderTextColor={colors.whiteColor}
            onChangeText={text => handleOnchange(text)}
          />
        </View>

        <Icon
          name="bag-handle-outline"
          color={colors.themeColor}
          size={26}
          onPress={() => navigation.navigate('bought')}
        />
      </View>
      {loading ? (
        <Loader />
      ) : (
        <View
          style={{
            flex: 1,
            backgroundColor: colors.blackColor,
            flexDirection: 'column',
            marginTop: moderateScale(12),
          }}>
          <AccountScreen />
        </View>
      )}
    </WrapperContainer>
  );
};

export default SearchScreen;

const styles = StyleSheet.create({
  input: {
    height: moderateScale(42),
    backgroundColor: colors.blackColor,
    flex: 1,
    borderWidth: 1,
    borderColor: colors.themeColor,
    borderRadius: moderateScale(26),
    paddingLeft: moderateScale(34),
    fontSize: textScale(16),
    color: colors.whiteColor,
    fontFamily: fontFamily.medium,
    marginLeft: moderateScale(7),
    marginRight: moderateScale(7),
  },
});
