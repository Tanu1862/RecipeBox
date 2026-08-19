import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { followRequest, followStatusRequest, getFollowersRequest, getFollowingRequest, getPublicProfileRequest, getPublicRecipesRequest, unfollowRequest } from "./socialService";
const fail=(e,a)=>a.rejectWithValue(e.response?.data?.message||e.message||"Social request failed");
export const fetchPublicProfile=createAsyncThunk("social/profile",async(v,a)=>{try{return await getPublicProfileRequest(v)}catch(e){return fail(e,a)}});
export const fetchPublicRecipes=createAsyncThunk("social/recipes",async(v,a)=>{try{return await getPublicRecipesRequest(v)}catch(e){return fail(e,a)}});
export const fetchFollowers=createAsyncThunk("social/followers",async(v,a)=>{try{return await getFollowersRequest(v)}catch(e){return fail(e,a)}});
export const fetchFollowing=createAsyncThunk("social/following",async(v,a)=>{try{return await getFollowingRequest(v)}catch(e){return fail(e,a)}});
export const followUser=createAsyncThunk("social/follow",async(v,a)=>{try{return {userId:v,...await followRequest(v)}}catch(e){return fail(e,a)}});
export const unfollowUser=createAsyncThunk("social/unfollow",async(v,a)=>{try{return {userId:v,...await unfollowRequest(v)}}catch(e){return fail(e,a)}});
export const fetchFollowStatus=createAsyncThunk("social/status",async(v,a)=>{try{return {userId:v,...await followStatusRequest(v)}}catch(e){return fail(e,a)}});
const empty={page:1,limit:12,total:0,pages:0};
const slice=createSlice({name:"social",initialState:{publicProfile:null,profileRecipes:[],followers:[],following:[],followStatus:{},profilePagination:empty,pagination:empty,profileLoading:false,listLoading:false,actionLoading:{},error:null},reducers:{resetSocial:state=>{state.publicProfile=null;state.profileRecipes=[];state.followers=[];state.following=[];state.error=null}},extraReducers:b=>{const err=(s,a)=>{s.profileLoading=false;s.listLoading=false;s.error=a.payload};b
.addCase(fetchPublicProfile.pending,s=>{s.profileLoading=true;s.error=null}).addCase(fetchPublicProfile.fulfilled,(s,a)=>{s.profileLoading=false;s.publicProfile=a.payload.user;s.followStatus[a.payload.user._id]=a.payload.user.isFollowing}).addCase(fetchPublicProfile.rejected,err)
.addCase(fetchPublicRecipes.pending,s=>{s.listLoading=true}).addCase(fetchPublicRecipes.fulfilled,(s,a)=>{s.listLoading=false;s.profileRecipes=a.payload.recipes;s.profilePagination=a.payload.pagination}).addCase(fetchPublicRecipes.rejected,err)
.addCase(fetchFollowers.pending,s=>{s.listLoading=true;s.error=null}).addCase(fetchFollowers.fulfilled,(s,a)=>{s.listLoading=false;s.followers=a.payload.users;s.pagination=a.payload.pagination;a.payload.users.forEach(u=>{s.followStatus[u._id]=u.isFollowing})}).addCase(fetchFollowers.rejected,err)
.addCase(fetchFollowing.pending,s=>{s.listLoading=true;s.error=null}).addCase(fetchFollowing.fulfilled,(s,a)=>{s.listLoading=false;s.following=a.payload.users;s.pagination=a.payload.pagination;a.payload.users.forEach(u=>{s.followStatus[u._id]=u.isFollowing})}).addCase(fetchFollowing.rejected,err)
.addCase(fetchFollowStatus.fulfilled,(s,a)=>{s.followStatus[a.payload.userId]=a.payload.isFollowing})
.addCase(followUser.pending,(s,a)=>{s.actionLoading[a.meta.arg]=true}).addCase(followUser.fulfilled,(s,a)=>{s.actionLoading[a.payload.userId]=false;s.followStatus[a.payload.userId]=true;if(s.publicProfile?._id===a.payload.userId)s.publicProfile.followersCount=a.payload.followersCount}).addCase(followUser.rejected,(s,a)=>{s.actionLoading[a.meta.arg]=false;s.error=a.payload})
.addCase(unfollowUser.pending,(s,a)=>{s.actionLoading[a.meta.arg]=true}).addCase(unfollowUser.fulfilled,(s,a)=>{s.actionLoading[a.payload.userId]=false;s.followStatus[a.payload.userId]=false;if(s.publicProfile?._id===a.payload.userId)s.publicProfile.followersCount=a.payload.followersCount}).addCase(unfollowUser.rejected,(s,a)=>{s.actionLoading[a.meta.arg]=false;s.error=a.payload});}});
export const {resetSocial}=slice.actions;export default slice.reducer;
