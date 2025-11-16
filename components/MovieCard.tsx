import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";
import { icons } from "../constants/icons";
import { deleteSavedMovie, isMovieSaved, saveMovie } from "../services/appWrite";

interface MovieCardProps extends Movie {
  hideSaveButton?: boolean;
  showDeleteButton?: boolean;
  documentId?: string;
  onDelete?: () => void;
}

const MovieCard = ({
  id,
  poster_path,
  title,
  vote_average,
  release_date,
  original_language,
  hideSaveButton = false,
  showDeleteButton = false,
  documentId: propDocumentId,
  onDelete,
}: MovieCardProps) => {
  const [saved, setSaved] = useState(false);
  const [documentId, setDocumentId] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!hideSaveButton) {
      checkIfSaved();
    }
  }, [id, hideSaveButton]);

  const checkIfSaved = async () => {
    try {
      const { isSaved, documentId: docId } = await isMovieSaved(id);
      setSaved(isSaved);
      setDocumentId(docId);
    } catch (error) {
      console.error("Error checking saved status:", error);
    }
  };

  const handleSave = async () => {
    if (saving) return;

    setSaving(true);
    try {
      if (saved && documentId) {
        // Unsave the movie
        await deleteSavedMovie(documentId);
        setSaved(false);
        setDocumentId(undefined);
      } else {
        // Save the movie
        await saveMovie({
          id,
          title,
          poster_path,
          vote_average,
          release_date,
          original_language,
          adult: false,
          backdrop_path: "",
          genre_ids: [],
          original_title: title,
          overview: "",
          popularity: 0,
          video: false,
          vote_count: 0,
        });
        await checkIfSaved();
        Alert.alert("Success", "Movie saved successfully!");
      }
    } catch (error: any) {
      if (error.message === "Movie is already saved") {
        Alert.alert("Info", "Movie is already saved");
      } else {
        Alert.alert("Error", "Failed to save movie. Please try again.");
      }
      console.error("Error saving movie:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (saving) return;

    const docIdToDelete = propDocumentId || documentId;
    if (!docIdToDelete) return;

    Alert.alert(
      "Remove Movie",
      "Are you sure you want to remove this movie from your saved list?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setSaving(true);
            try {
              await deleteSavedMovie(docIdToDelete);
              if (onDelete) {
                onDelete();
              }
            } catch (error) {
              Alert.alert("Error", "Failed to remove movie. Please try again.");
              console.error("Error deleting movie:", error);
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View className="w-[30%]">
      <View className="relative">
        <Link href={`/movies/${id}`} asChild>
          <TouchableOpacity>
            <Image
              source={{
                uri: poster_path
                  ? `https://image.tmdb.org/t/p/w500${poster_path}`
                  : "https://placehold.co/600x400/1a1a1a/ffffff.png",
              }}
              className="w-full h-52 rounded-lg"
              resizeMode="cover"
            />
          </TouchableOpacity>
        </Link>
        {!hideSaveButton && (
          <TouchableOpacity
            onPress={handleSave}
            className="absolute top-2 right-2 bg-black/50 rounded-full p-2"
            disabled={saving}
          >
            <Image
              source={icons.save}
              className="size-4"
              tintColor={saved ? "#FFD700" : "#fff"}
            />
          </TouchableOpacity>
        )}
        {showDeleteButton && (
          <TouchableOpacity
            onPress={handleDelete}
            className="absolute top-2 right-2 bg-red-500/80 rounded-full p-2"
            disabled={saving}
          >
            <Text className="text-white text-xs font-bold">×</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text className="text-sm font-bold text-white mt-2 " numberOfLines={1}>
        {title}
      </Text>
      <View className="flex-row items-center justify-start gap-x-1  ">
        <Image source={icons.star} className="size-4" />
        <Text className="text-xs text-white font-bold uppercase ">
          {Math.round(vote_average / 2)}
        </Text>
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-light-300 font-medium mt-1">
          {release_date?.split("-")[0] || ""}
        </Text>
        <Text className="text-light-300 text-xs font-medium">
          {original_language || ""}
        </Text>
      </View>
    </View>
  );
};

export default MovieCard;
