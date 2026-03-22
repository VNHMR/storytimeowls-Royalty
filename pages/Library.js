import React, { Component, useContext, useState } from "react";
import {
  ImageBackground,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { hm, em, W, H } from "../config/uivar";

const [loading, setLoading] = useState(true);
const { state: authState } = useContext(AuthContext);
const [data, setData] = useState([]);

const getAllBooks = (dispatch) => {
  return async () => {
    try {
      const token = await common.getAsyncVal("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await yonyonApi.get(`/questions`, config);
      setData(response.data);
      setLoading(false);
    } catch (e) {
      console.log(e);
    }
  };
};

export default class LibraryScreen extends Component {}

const FeedScreen = () => {
  const [loading, setLoading] = useState(true);
  const { state: authState } = useContext(AuthContext);
  const [data, setData] = useState([]);

  const getAllQuestions = (dispatch) => {
    return async () => {
      try {
        const token = await common.getAsyncVal("token");
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const response = await yonyonApi.get(`/questions`, config);
        setData(response.data);
        setLoading(false);
      } catch (e) {
        console.log(e);
      }
    };
  };
  useEffect(() => {
    getAllQuestions();
  }, []);

  return (
    <ScrollView style={styles.container}>
      {loading ? (
        <ActivityIndicator />
      ) : (
        <View style={styles.listContainer}>
          <QuestionCard data={data} />
        </View>
      )}
    </ScrollView>
  );
};

// const storyArray = [
//   {
//     title: 'Miracle Potion',
//     cover_image: require('../images/story_cover_1.png'),
//     full_image: require('../images/story_full.png'),
//   },
//   {
//     title: 'Greasy and Grimy',
//     cover_image: require('../images/story_cover_6.png'),
//     full_image: require('../images/story_full.png'),
//   },
//   {
//     title: 'Magic Sword',
//     cover_image: require('../images/story_cover_3.png'),
//     full_image: require('../images/story_full.png'),
//   },
//   {
//     title: 'Lost Coins',
//     cover_image: require('../images/story_cover_4.png'),
//     full_image: require('../images/story_full.png'),
//   },
//   {
//     title: 'Flying Cows',
//     cover_image: require('../images/story_cover_5.png'),
//     full_image: require('../images/story_full.png'),
//   },
//   {
//     title: 'Vacuum Cat',
//     cover_image: require('../images/story_cover_2.png'),
//     full_image: require('../images/story_full.png'),
//   },
// ];

// export default class OverViewScreen extends Component {
//   static navigationOptions = {
//     //     headerStyle: {
//     //         display: 'none'
//     //     }
//     headerShown: false,
//   };

//   goToStory(index) {
//     this.props.navigation.navigate('story');
//   }
//   render() {
//     return (
//       <ImageBackground
//         source={require('../images/overview_bg.png')}
//         style={{
//           width: W,
//           height: H,
//         }}>
//         <ImageBackground
//           source={require('../images/overview_title.png')}
//           style={{
//             width: 200 * em,
//             height: 200 * hm,
//             marginTop: 10 * hm,
//             alignSelf: 'center',
//             paddingTop: 2 * hm,
//           }}>
//           <Text
//             style={{
//               fontSize: 25 * em,
//               marginTop: 50 * hm,
//               color: 'rgb(244,116,3)',
//               textAlign: 'center',
//             }}>
//             LIBRARY
//           </Text>
//         </ImageBackground>
//         <ScrollView
//           style={{width: W, left: 0, right: 30 * em, paddingRight: 30 * em}}
//           horizontal={true}>
//           <View
//             style={{display: 'flex', flexWrap: 'wrap', flexDirection: 'row'}}>
//             {storyArray.map((item, index) => (
//               <View
//                 style={{
//                   width: 150 * em,
//                   height: 150 * em,
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                 }}
//                 key={index}>
//                 <TouchableOpacity
//                   style={{
//                     left: 0 * em,
//                     right: 17 * em,
//                     top: 5 * em,
//                     width: 135 * em,
//                     height: 118 * em,
//                   }}
//                   onPress={this.goToStory.bind(this, index)}>
//                   <ImageBackground
//                     source={item.full_image}
//                     style={{width: '100%', height: '100%'}}>
//                     <View
//                       style={{
//                         flex: 1,
//                         padding: 50 * em,
//                         left: 40 * em,
//                         right: 40 * em,
//                         width: '50%',
//                         height: '50%',
//                         justifyContent: 'center',
//                         alignItems: 'center',
//                       }}>
//                       <Image
//                         source={item.cover_image}
//                         style={{
//                           left: -15 * em,
//                           width: 40 * em,
//                           height: 40 * em,
//                           resizeMode: 'contain',
//                         }}
//                       />
//                     </View>
//                   </ImageBackground>
//                 </TouchableOpacity>
//                 <ImageBackground
//                   source={require('../images/story_banner.png')}
//                   style={{
//                     left: 17 * em,
//                     right: 15 * em,
//                     top: 99 * em,
//                     width: 120 * em,
//                     height: 73 * em,
//                     position: 'absolute',
//                     bottom: 40 * em,
//                     paddingTop: 25 * em,
//                     resizeMode: 'contain',
//                   }}>
//                   <Text
//                     style={{
//                       fontSize: 15 * em,
//                       top: 15 * em,
//                       color: 'black',
//                       textAlign: 'center',
//                     }}>
//                     {item.title}
//                   </Text>
//                 </ImageBackground>
//               </View>
//             ))}
//           </View>
//         </ScrollView>
//       </ImageBackground>
//     );
//   }
// }
