import { FeedScreen } from '../../features/feed/presentation/screens/FeedScreen';
import { COLORS } from '../../shared/theme';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';

const Stack = createStackNavigator();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Feed"
        screenOptions={{
          cardStyle: { backgroundColor: COLORS?.background || '#09090b' },
          headerShown: false,
        }}
      >
        <Stack.Screen name="Feed" component={FeedScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
