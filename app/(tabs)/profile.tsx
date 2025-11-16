import { icons } from "@/constants/icons";
import { images } from "@/constants/images";
import { getSavedMovies, getTrendingMovies } from "@/services/appWrite";
import useFetch from "@/services/useFetch";
import React from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  View,
} from "react-native";
import "../globals.css";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: any;
}

const StatCard = ({ label, value, icon }: StatCardProps) => (
  <View className="bg-dark-100 rounded-lg p-4 flex-1 items-center">
    <Image source={icon} className="size-6 mb-2" tintColor="#A8B5DB" />
    <Text className="text-white text-2xl font-bold">{value}</Text>
    <Text className="text-light-300 text-xs mt-1 text-center">{label}</Text>
  </View>
);

const profile = () => {
  const {
    data: savedMovies,
    loading: savedLoading,
    error: savedError,
  } = useFetch(getSavedMovies, true);

  const {
    data: trendingMovies,
    loading: trendingLoading,
    error: trendingError,
  } = useFetch(getTrendingMovies, true);

  const savedCount = savedMovies?.length || 0;
  const trendingCount = trendingMovies?.length || 0;
  const totalSearches = trendingMovies?.reduce((sum, movie) => sum + (movie.count || 0), 0) || 0;

  const isLoading = savedLoading || trendingLoading;

  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="absolute w-full z-0" />
      <ScrollView
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 80, paddingBottom: 100 }}
      >
        <Image
          source={icons.logo}
          className="w-12 h-10 mb-8 mx-auto"
        />
        
        {/* Profile Header */}
        <View className="items-center mb-8">
          <View className="bg-dark-100 rounded-full p-4 mb-4">
            <Image
              source={icons.person}
              className="size-16"
              tintColor="#A8B5DB"
            />
          </View>
          <Text className="text-white text-2xl font-bold mb-1">
            Movie Enthusiast
          </Text>
          <Text className="text-light-300 text-sm">
            Your movie collection
          </Text>
        </View>

        {isLoading ? (
          <View className="py-10">
            <ActivityIndicator size="large" color="#0000FF" />
          </View>
        ) : savedError || trendingError ? (
          <View className="py-10 items-center">
            <Text className="text-red-500 text-center">
              Something went wrong! Please try again.
            </Text>
          </View>
        ) : (
          <>
            {/* Statistics Cards */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Your Statistics
              </Text>
              <View className="flex-row gap-3">
                <StatCard
                  label="Saved Movies"
                  value={savedCount}
                  icon={icons.save}
                />
                <StatCard
                  label="Trending Searches"
                  value={trendingCount}
                  icon={icons.search}
                />
              </View>
              <View className="flex-row gap-3 mt-3">
                <StatCard
                  label="Total Searches"
                  value={totalSearches}
                  icon={icons.star}
                />
                <View className="bg-dark-100 rounded-lg p-4 flex-1 items-center justify-center">
                  <Text className="text-light-300 text-xs text-center">
                    Keep exploring!
                  </Text>
                </View>
              </View>
            </View>

            {/* Activity Section */}
            <View className="mb-6">
              <Text className="text-white text-lg font-bold mb-4">
                Recent Activity
              </Text>
              <View className="bg-dark-100 rounded-lg p-4">
                {trendingMovies && trendingMovies.length > 0 ? (
                  <View>
                    <Text className="text-light-200 text-sm mb-3">
                      Your Top Searches:
                    </Text>
                    {trendingMovies.slice(0, 5).map((movie, index) => (
                      <View
                        key={movie.movie_id}
                        className="flex-row items-center justify-between py-2 border-b border-dark-200/30 last:border-b-0"
                      >
                        <View className="flex-row items-center flex-1">
                          <Text className="text-accent text-sm font-bold mr-2">
                            {index + 1}.
                          </Text>
                          <Text className="text-white text-sm flex-1" numberOfLines={1}>
                            {movie.title}
                          </Text>
                        </View>
                        <Text className="text-light-300 text-xs">
                          {movie.count}x
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className="text-light-300 text-sm text-center py-4">
                    No search history yet
                  </Text>
                )}
              </View>
            </View>

            {/* App Info */}
            <View className="bg-dark-100 rounded-lg p-4">
              <Text className="text-white text-lg font-bold mb-3">
                About MovieApp
              </Text>
              <Text className="text-light-300 text-sm leading-5">
                Discover and save your favorite movies. Explore trending films,
                search for new releases, and build your personal movie collection.
              </Text>
              <View className="mt-4 pt-4 border-t border-dark-200/30">
                <Text className="text-light-300 text-xs">
                  Version 1.0.0
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default profile;
