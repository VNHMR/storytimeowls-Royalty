import React, { useState, useEffect } from "react";
import { em, hm, W, H } from "../constants/uivar";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import {
  SafeAreaView,
  StyleSheet,
  ScrollView,
  View,
  Text,
  StatusBar,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
} from "react-native";

export default function Searchbar({ value, updateSearch, style }) {
  const [query, setQuery] = useState();
  const [error, setError] = useState();
  return (
    <View style={[styles.container, style]}>
      <View style={styles.searchContainer}>
        <TextInput
          value={query}
          placeholder="Search"
          placeholderTextColor={COLORS.lightGray4}
          keyboardAppearance="dark" // for IOS only
          disableFullscreenUI={true}
          maxLength={25}
          style={styles.textInput}
          onChangeText={(text) => {
            // console.clear();
            //  console.log("API data  ", value);
            var letters = /^$|^[a-zA-Z._\b ]+$/;
            // if (text.length > 12)
            //     setError("Query too long.")
            if (text.match(letters)) {
              setQuery(text);
              updateSearch(text);
              if (error) setError(false);
            } else setError("Please enter alphabets only");
          }}
        />
        {query ? (
          <TouchableOpacity
            onPress={() => {
              setQuery("");
              updateSearch("");
            }}
            style={styles.vwClear}
          >
            <Image
              style={[styles.icSearch, { borderRadius: 3 }]} //icClear
              source={icons.exitBlue_icon}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.vwClear} />
        )}
        {/*  <TouchableOpacity style={styles.vwSearch}>
          <Image
            style={styles.icSearch}
            source={icons.search_icon}
          />
        </TouchableOpacity> */}
      </View>
      {error && <Text style={styles.txtError}>{error}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({
  txtError: {
    width: 200 * em,
    color: COLORS.primary,
  },
  vwClear: {
    height: 18,
    width: 18,
    flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
  },
  textInput: {
    ...FONTS.h4,
    flex: 1,
    fontSize: SIZES.body3,
    color: COLORS.lightGray4,
    // paddingTop: 8 * hm,
    // backgroundColor: COLORS.primary,
    justifyContent: "center",
  },

  vwSearch: {
    flex: 0.2,
    justifyContent: "center",
    alignItems: "center",
  },
  icSearch: {
    alignSelf: "center",
    justifyContent: "center",
    padding: 2,
    // height: 35*hm,
    // width: 19*em,
    height: 18,
    width: 18,
    backgroundColor: COLORS.black,
  },
  searchContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 0,
    paddingLeft: 8,
    paddingRight: 8,
    width: 220 * em,
    height: 100 * hm,
    flexDirection: "row",
    backgroundColor: COLORS.black,
    borderRadius: SIZES.radius,
    borderColor: COLORS.white,
    borderWidth: 1,
  },
  container: {
    height: 100 * hm,
    width: 300 * em,
    //  marginTop:20*hm,
    backgroundColor: COLORS.black,
    textAlign: "left",
    paddingLeft: 8 * em,
    alignSelf: "flex-end",
    // borderRadius:SIZES.radiusLow,
    // borderRadius: 23,
    //  borderColor:COLORS.black
  },
});
