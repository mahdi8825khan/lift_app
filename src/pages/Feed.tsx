import { MadeWithDyad } from "@/components/made-with-dyad";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Feed = () => {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">LIFT Feed</h1>
      <p className="text-center text-lg text-gray-600 dark:text-gray-300 mb-12">
        Welcome to your personalized feed. Posts from various users will appear here!
      </p>

      {/* Placeholder for posts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Example Post 1</CardTitle>
          </CardHeader>
          <CardContent>
            <img src="/placeholder.svg" alt="Placeholder" className="w-full h-48 object-cover rounded-md mb-4" />
            <p className="text-gray-700 dark:text-gray-200">This is an example post content. Imagine beautiful images and inspiring messages here!</p>
            <div className="flex justify-between items-center mt-4 text-sm text-gray-500 dark:text-gray-400">
              <span>Posted by: User1</span>
              <span>0 Likes</span>
            </div>
          </CardContent>
        </Card>
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Example Post 2</CardTitle>
          </CardHeader>
          <CardContent>
            <img src="/placeholder.svg" alt="Placeholder" className="w-full h-48 object-cover rounded-md mb-4" />
            <p className="text-gray-700 dark:text-gray-200">Another great post to inspire and connect with others in the community.</p>
            <div className="flex justify-between items-center mt-4 text-sm text-gray-500 dark:text-gray-400">
              <span>Posted by: User2</span>
              <span>0 Likes</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <MadeWithDyad />
    </div>
  );
};

export default Feed;