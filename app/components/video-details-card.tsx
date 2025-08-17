'use client';

// A simple display component for the video's core information.
// It includes the "Update" dialog as a child component.

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UpdateVideoDialog } from "./update-video-dialog";
import type { youtube_v3 } from "googleapis";

interface VideoDetailsCardProps {
    video: youtube_v3.Schema$Video;
}

export function VideoDetailsCard({ video }: VideoDetailsCardProps) {
    if (!video.snippet || !video.statistics) {
        return <Card><CardHeader><CardTitle>Video Not Found</CardTitle></CardHeader></Card>;
    }
    const { title, description, publishedAt, channelTitle } = video.snippet;
    const { viewCount, likeCount, commentCount } = video.statistics;

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-xl">{title}</CardTitle>
                        <CardDescription>Published by {channelTitle} on {new Date(publishedAt!).toLocaleDateString()}</CardDescription>
                    </div>
                    <UpdateVideoDialog currentTitle={title!} currentDescription={description!} />
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex space-x-6 text-sm mb-4">
                    <span>{Number(viewCount).toLocaleString()} views</span>
                    <span>{Number(likeCount).toLocaleString()} likes</span>
                    <span>{Number(commentCount).toLocaleString()} comments</span>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}