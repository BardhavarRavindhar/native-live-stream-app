import React from 'react';
import {View, Text, TextInput, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import colors from '../styles/colors';
import {moderateScale, textScale} from '../styles/responsiveSize';
const InputComp = ({
  label,
  iconName,
  error,
  password,
  placeholder,
  height,
  onSubmitEditing,
  returnKeyType,
  editable = true,
  multiline = false,
  onFocus = () => {},
  ...props
}) => {
  const [hidePassword, setHidePassword] = React.useState(password);
  const [isFocused, setIsFocused] = React.useState(false);
  return (
    <View style={{backgroundColor: colors.blackColor}}>
      {label && <Text style={style.label}>{label}</Text>}

      <View
        style={[
          style.inputContainer,
          {
            borderColor: error
              ? colors.redColor
              : isFocused
              ? colors.themeColor
              : colors.gray1,
            alignItems: 'center',
            height: height ? height : moderateScale(52),
          },
        ]}>
        {iconName && (
          <Icon
            name={iconName}
            style={{
              color: colors.lightColor,
              fontSize: moderateScale(22),
              marginRight: moderateScale(5),
            }}
          />
        )}

        <TextInput
          autoCorrect={false}
          onFocus={() => {
            onFocus();
            setIsFocused(true);
          }}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={hidePassword}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          multiline={multiline}
          editable={editable}
          placeholder={placeholder}
          placeholderTextColor={colors.whiteColor}
          style={{color: colors.whiteColor, flex: 1, fontSize: textScale(15)}}
          {...props}
        />
        {password && (
          <Icon
            onPress={() => setHidePassword(!hidePassword)}
            name={hidePassword ? 'eye-outline' : 'eye-off-outline'}
            style={{color: colors.lightColor, fontSize: 22}}
          />
        )}
      </View>
      {error && (
        <Text
          style={{
            color: colors.redColor,
            fontSize: 12,
            top: moderateScale(-8),
          }}>
          {error} *
        </Text>
      )}
    </View>
  );
};

const style = StyleSheet.create({
  label: {
    // marginVertical: 2,
    fontSize: textScale(14),
    color: colors.whiteColor,
    textTransform: 'capitalize',
    // marginBottom: moderateScale(5),
  },
  inputContainer: {
    backgroundColor: colors.blackColor,
    flexDirection: 'row',
    paddingHorizontal: 15,
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    marginBottom: moderateScale(15),
  },
});

export default InputComp;
