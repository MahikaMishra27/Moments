
import os
from uuid import UUID
from datetime import datetime, timezone
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise RuntimeError("Supabase credentials are missing from .env")

supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY
)

app = FastAPI(title="Moments API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()


class GreetingCreate(BaseModel):
    recipient: str = Field(min_length=1, max_length=100)
    occasion: str = Field(min_length=1, max_length=50)
    message: str = Field(min_length=1, max_length=5000)
    sender: str = Field(min_length=1, max_length=100)
    theme: str = "midnight"


class GreetingReplyCreate(BaseModel):
    sender_name: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=1, max_length=2000)
    reaction: str | None = None

# TIME CAPSULE MODELS

class CapsuleCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1000)
    visibility: Literal["private", "shared"] = "private"
    unlock_at: datetime

class MemorySpaceCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=1000)


class MemoryCreate(BaseModel):
    memory_type: Literal["text", "photo", "video"] = "text"
    title: str | None = Field(default=None, max_length=150)
    caption: str | None = Field(default=None, max_length=500)
    content: str | None = Field(default=None, max_length=10000)
    media_path: str | None = Field(default=None, max_length=500)


class MemoryInvitationCreate(BaseModel):
    invitee_email: str = Field(min_length=5, max_length=255)


class MemoryReactionCreate(BaseModel):
    reaction: Literal["❤️", "🥹", "😂", "🎉", "😍"]

class CapsuleItemCreate(BaseModel):
    item_type: Literal[
        "letter",
        "photo",
        "video",
        "voice_note",
        "goal",
        "prediction"
    ]

    title: str | None = Field(default=None, max_length=150)
    content: str | None = Field(default=None, max_length=10000)
    storage_path: str | None = Field(default=None, max_length=500)
class CapsuleInviteCreate(BaseModel):
    invitee_email: str = Field(min_length=5, max_length=255)


# AUTHENTICATION

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        auth_response = supabase.auth.get_user(token)

        if not auth_response.user:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token."
            )

        return str(auth_response.user.id)

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Authentication failed. Please log in again."
        )


@app.get("/")
def home():
    return {"message": "Welcome to Moments API!"}


@app.get("/health")
def health():
    try:
        supabase.table("greetings").select("id").limit(1).execute()
        return {"status": "healthy", "database": "connected"}
    except Exception as error:
        print("Health check error:", str(error))
        raise HTTPException(
            status_code=503,
            detail="Database connection failed."
        )


# GREETINGS

@app.post("/greetings")
def create_greeting(
    greeting: GreetingCreate,
    user_id: str = Depends(get_current_user)
):
    try:
        greeting_data = greeting.model_dump()
        greeting_data["owner_id"] = user_id

        result = (
            supabase.table("greetings")
            .insert(greeting_data)
            .execute()
        )

        return result.data[0]

    except Exception as error:
        print("Greeting creation error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not save greeting."
        )


@app.get("/greetings/{greeting_id}")
def get_greeting(greeting_id: UUID):
    try:
        result = (
            supabase.table("greetings")
            .select(
                "id, recipient, occasion, message, sender, theme, created_at"
            )
            .eq("id", str(greeting_id))
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Greeting not found."
            )

        return result.data[0]

    except HTTPException:
        raise
    except Exception as error:
        print("Greeting retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve greeting."
        )


# REPLIES

@app.post("/greetings/{greeting_id}/replies")
def create_greeting_reply(
    greeting_id: UUID,
    reply: GreetingReplyCreate
):
    try:
        greeting_result = (
            supabase.table("greetings")
            .select("id")
            .eq("id", str(greeting_id))
            .execute()
        )

        if not greeting_result.data:
            raise HTTPException(
                status_code=404,
                detail="Greeting not found."
            )

        result = (
            supabase.table("greeting_replies")
            .insert({
                "greeting_id": str(greeting_id),
                "sender_name": reply.sender_name.strip(),
                "message": reply.message.strip(),
                "reaction": reply.reaction
            })
            .execute()
        )

        return result.data[0]

    except HTTPException:
        raise
    except Exception as error:
        print("Reply creation error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not save your reply."
        )


@app.get("/greetings/{greeting_id}/replies")
def get_greeting_replies(greeting_id: UUID):
    try:
        result = (
            supabase.table("greeting_replies")
            .select("*")
            .eq("greeting_id", str(greeting_id))
            .order("created_at", desc=False)
            .execute()
        )

        return result.data

    except Exception as error:
        print("Reply retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve replies."
        )


# VIEW TRACKING

@app.post("/greetings/{greeting_id}/views")
def record_greeting_view(greeting_id: UUID):
    try:
        greeting_result = (
            supabase.table("greetings")
            .select("id")
            .eq("id", str(greeting_id))
            .execute()
        )

        if not greeting_result.data:
            raise HTTPException(
                status_code=404,
                detail="Greeting not found."
            )

        supabase.table("greeting_views").insert({
            "greeting_id": str(greeting_id)
        }).execute()

        return {"message": "View recorded successfully."}

    except HTTPException:
        raise
    except Exception as error:
        print("View tracking error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not record greeting view."
        )


# PRIVATE CREATOR ANALYTICS

@app.get("/greetings/{greeting_id}/views")
def get_greeting_views(
    greeting_id: UUID,
    user_id: str = Depends(get_current_user)
):
    try:
        greeting_result = (
            supabase.table("greetings")
            .select("id, owner_id")
            .eq("id", str(greeting_id))
            .execute()
        )

        if not greeting_result.data:
            raise HTTPException(
                status_code=404,
                detail="Greeting not found."
            )

        if greeting_result.data[0]["owner_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="You cannot access these analytics."
            )

        result = (
            supabase.table("greeting_views")
            .select("id, viewed_at")
            .eq("greeting_id", str(greeting_id))
            .order("viewed_at", desc=True)
            .execute()
        )

        return {
            "total_views": len(result.data),
            "last_viewed_at": (
                result.data[0]["viewed_at"]
                if result.data else None
            )
        }

    except HTTPException:
        raise
    except Exception as error:
        print("View retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve greeting views."
        )

# MY GREETINGS

@app.get("/my-greetings")
def get_my_greetings(
    user_id: str = Depends(get_current_user)
):
    try:
        result = (
            supabase.table("greetings")
            .select(
                "id, recipient, occasion, message, sender, theme, created_at"
            )
            .eq("owner_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "total": len(result.data),
            "greetings": result.data
        }

    except Exception as error:
        print("My greetings retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve your greetings."
        )
    # INDIVIDUAL GREETING ANALYTICS

@app.get("/greetings/{greeting_id}/analytics")
def get_greeting_analytics(
    greeting_id: str,
    user_id: str = Depends(get_current_user)
):
    try:
        # Check that this greeting belongs to the logged-in user
        greeting = (
            supabase.table("greetings")
            .select("id")
            .eq("id", greeting_id)
            .eq("owner_id", user_id)
            .execute()
        )

        if not greeting.data:
            raise HTTPException(
                status_code=404,
                detail="Greeting not found."
            )

        # Count views
        views = (
            supabase.table("greeting_views")
            .select("id")
            .eq("greeting_id", greeting_id)
            .execute()
        )

        # Count replies
        replies = (
            supabase.table("greeting_replies")
            .select("id")
            .eq("greeting_id", greeting_id)
            .execute()
        )

        return {
            "greeting_id": greeting_id,
            "total_views": len(views.data),
            "total_replies": len(replies.data)
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Greeting analytics error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve greeting analytics."
        )
# CREATOR DASHBOARD

@app.get("/dashboard/summary")
def get_dashboard_summary(
    user_id: str = Depends(get_current_user)
):
    try:
        greeting_result = (
            supabase.table("greetings")
            .select(
                "id, recipient, occasion, sender, theme, created_at"
            )
            .eq("owner_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )

        greetings = greeting_result.data
        greeting_ids = [item["id"] for item in greetings]

        total_views = 0
        total_replies = 0

        if greeting_ids:
            views_result = (
                supabase.table("greeting_views")
                .select("id")
                .in_("greeting_id", greeting_ids)
                .execute()
            )

            replies_result = (
                supabase.table("greeting_replies")
                .select("id")
                .in_("greeting_id", greeting_ids)
                .execute()
            )

            total_views = len(views_result.data)
            total_replies = len(replies_result.data)

        return {
            "total_greetings": len(greetings),
            "total_views": total_views,
            "total_replies": total_replies,
            "recent_greetings": greetings[:10]
        }

    except Exception as error:
        print("Dashboard summary error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not load dashboard data."
        )

# DELETE GREETING

@app.delete("/greetings/{greeting_id}")
def delete_greeting(
    greeting_id: str,
    user_id: str = Depends(get_current_user)
):
    try:
        # Verify that the greeting belongs to the logged-in user
        greeting = (
            supabase.table("greetings")
            .select("id")
            .eq("id", greeting_id)
            .eq("owner_id", user_id)
            .execute()
        )

        if not greeting.data:
            raise HTTPException(
                status_code=404,
                detail="Greeting not found."
            )

        # Delete the greeting
        result = (
            supabase.table("greetings")
            .delete()
            .eq("id", greeting_id)
            .eq("owner_id", user_id)
            .execute()
        )

        return {
            "message": "Greeting deleted successfully."
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Greeting deletion error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not delete greeting."
        )
# CREATE TIME CAPSULE

@app.post("/capsules")
def create_capsule(
    capsule: CapsuleCreate,
    user_id: str = Depends(get_current_user)
):
    try:
        # Unlock date must include a timezone
        if capsule.unlock_at.tzinfo is None:
            raise HTTPException(
                status_code=400,
                detail="Unlock date must include a timezone."
            )

        # Unlock date must be in the future
        if capsule.unlock_at <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=400,
                detail="Unlock date must be in the future."
            )

        # Create capsule
        result = (
            supabase.table("capsules")
            .insert({
                "owner_id": user_id,
                "title": capsule.title.strip(),
                "description": capsule.description,
                "visibility": capsule.visibility,
                "unlock_at": capsule.unlock_at.isoformat()
            })
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=500,
                detail="Could not create capsule."
            )

        created_capsule = result.data[0]

        # Add creator as capsule owner
        supabase.table("capsule_members").insert({
            "capsule_id": created_capsule["id"],
            "user_id": user_id,
            "role": "owner"
        }).execute()

        return {
            "message": "Time capsule created successfully.",
            "capsule": created_capsule
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Capsule creation error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not create time capsule."
        )
@app.post("/memory-spaces")
def create_memory_space(
    space: MemorySpaceCreate,
    current_user=Depends(get_current_user)
):
    try:
        # Create the memory space
        response = supabase.table("memory_spaces").insert({
            "owner_id": current_user,
            "title": space.title,
            "description": space.description
        }).execute()

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Could not create memory space."
            )

        created_space = response.data[0]
        space_id = created_space["id"]

        # Add creator as the owner/member
        try:
            supabase.table("memory_members").insert({
                "space_id": space_id,
                "user_id": current_user,
                "role": "owner"
            }).execute()

        except Exception:
            # Clean up the space if adding its owner fails
            supabase.table("memory_spaces").delete().eq(
                "id", space_id
            ).execute()
            raise

        return {
            "message": "Memory space created successfully!",
            "space": created_space
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not create memory space: {str(e)}"
        )

@app.get("/memory-spaces/{space_id}/memories")
def get_memories(
    space_id: UUID,
    current_user=Depends(get_current_user)
):
    try:
        # Verify membership
        membership = supabase.table("memory_members").select(
            "id"
        ).eq(
            "space_id", str(space_id)
        ).eq(
            "user_id", current_user
        ).execute()

        if not membership.data:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this memory space."
            )

        # Fetch memories in chronological order
        response = supabase.table("memories").select(
            "*"
        ).eq(
            "space_id", str(space_id)
        ).order(
            "created_at", desc=False
        ).execute()

        return {"memories": response.data}

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch memories: {str(e)}"
        )

@app.post("/memories/{memory_id}/reactions")
def add_memory_reaction(
    memory_id: UUID,
    reaction: MemoryReactionCreate,
    current_user=Depends(get_current_user)
):
    try:
        # Find the memory
        memory_response = supabase.table("memories").select(
            "id, space_id"
        ).eq(
            "id", str(memory_id)
        ).execute()

        if not memory_response.data:
            raise HTTPException(
                status_code=404,
                detail="Memory not found."
            )

        memory = memory_response.data[0]

        # Verify membership in the memory's space
        membership = supabase.table("memory_members").select(
            "id"
        ).eq(
            "space_id", memory["space_id"]
        ).eq(
            "user_id", current_user
        ).execute()

        if not membership.data:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this memory space."
            )

        # Insert or update the user's reaction
        response = supabase.table("memory_reactions").upsert(
            {
                "memory_id": str(memory_id),
                "user_id": current_user,
                "reaction": reaction.reaction
            },
            on_conflict="memory_id,user_id"
        ).execute()

        return {
            "message": "Reaction saved successfully!",
            "reaction": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not save reaction: {str(e)}"
        )

@app.get("/memories/{memory_id}/reactions")
def get_memory_reactions(
    memory_id: UUID,
    current_user=Depends(get_current_user)
):
    try:
        memory_response = supabase.table("memories").select(
            "id, space_id"
        ).eq("id", str(memory_id)).execute()

        if not memory_response.data:
            raise HTTPException(status_code=404, detail="Memory not found.")

        memory = memory_response.data[0]

        membership = supabase.table("memory_members").select(
            "id"
        ).eq(
            "space_id", memory["space_id"]
        ).eq(
            "user_id", current_user
        ).execute()

        if not membership.data:
            raise HTTPException(status_code=403, detail="You are not a member.")

        response = supabase.table("memory_reactions").select(
            "reaction, user_id"
        ).eq("memory_id", str(memory_id)).execute()

        counts = {}
        for item in response.data:
            emoji = item["reaction"]
            counts[emoji] = counts.get(emoji, 0) + 1

        return {
            "memory_id": str(memory_id),
            "total_reactions": len(response.data),
            "counts": counts,
            "reactions": response.data
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch reactions: {str(e)}"
        )


@app.post("/memory-spaces/{space_id}/invite")
def invite_to_memory_space(
    space_id: UUID,
    invitation: MemoryInvitationCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user)
):
    try:
        # Verify that the current user owns this space
        space_response = supabase.table("memory_spaces").select(
            "id, owner_id"
        ).eq(
            "id", str(space_id)
        ).execute()

        if not space_response.data:
            raise HTTPException(
                status_code=404,
                detail="Memory space not found."
            )

        space = space_response.data[0]

        if space["owner_id"] != current_user:
            raise HTTPException(
                status_code=403,
                detail="Only the owner can invite members."
            )

        # Get the authenticated user's email
        auth_response = supabase.auth.get_user(
            credentials.credentials
        )

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(
                status_code=401,
                detail="Could not verify your account email."
            )

        current_email = auth_response.user.email.lower()
        invitee_email = invitation.invitee_email.strip().lower()

        # Prevent inviting yourself
        if invitee_email == current_email:
            raise HTTPException(
                status_code=400,
                detail="You cannot invite yourself."
            )

        # Check existing invitation
        existing = supabase.table("memory_invitations").select(
            "id, status"
        ).eq(
            "space_id", str(space_id)
        ).eq(
            "invitee_email", invitee_email
        ).execute()

        if existing.data:
            existing_invite = existing.data[0]

            if existing_invite["status"] == "accepted":
                raise HTTPException(
                    status_code=400,
                    detail="This person is already a member."
                )

            if existing_invite["status"] == "pending":
                raise HTTPException(
                    status_code=400,
                    detail="An invitation is already pending."
                )

            response = supabase.table("memory_invitations").update({
                "status": "pending",
                "invited_by": current_user,
                "created_at": datetime.now(timezone.utc).isoformat()
            }).eq(
                "id", existing_invite["id"]
            ).execute()

        else:
            response = supabase.table("memory_invitations").insert({
                "space_id": str(space_id),
                "invitee_email": invitee_email,
                "invited_by": current_user
            }).execute()

        return {
            "message": "Invitation created successfully!",
            "invitation": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        print("Memory invitation error:", str(e))
        raise HTTPException(
            status_code=500,
            detail="Could not create invitation."
        )

@app.get("/memory-invitations")
def get_memory_invitations(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user)
):
    try:
        auth_response = supabase.auth.get_user(credentials.credentials)

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(
                status_code=401,
                detail="Could not verify your account email."
            )

        user_email = auth_response.user.email.lower()

        response = supabase.table("memory_invitations").select(
            "*, memory_spaces(title)"
        ).eq(
            "invitee_email", user_email
        ).eq(
            "status", "pending"
        ).execute()

        return response.data

    except HTTPException:
        raise
    except Exception as e:
        print("Memory invitations error:", str(e))
        raise HTTPException(
            status_code=500,
            detail="Could not fetch memory invitations."
        )

@app.post("/memory-invitations/{invitation_id}/accept")
def accept_memory_invitation(
    invitation_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user)
):
    try:
        auth_response = supabase.auth.get_user(credentials.credentials)

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(status_code=401, detail="Could not verify your account email.")

        user_email = auth_response.user.email.lower()

        invitation_response = supabase.table("memory_invitations").select(
            "*"
        ).eq(
            "id", str(invitation_id)
        ).eq(
            "invitee_email", user_email
        ).eq(
            "status", "pending"
        ).execute()

        if not invitation_response.data:
            raise HTTPException(status_code=404, detail="Pending invitation not found.")

        invitation = invitation_response.data[0]
        space_id = invitation["space_id"]

        existing_member = supabase.table("memory_members").select(
            "id"
        ).eq(
            "space_id", space_id
        ).eq(
            "user_id", current_user
        ).execute()

        if not existing_member.data:
            supabase.table("memory_members").insert({
                "space_id": space_id,
                "user_id": current_user,
                "role": "member"
            }).execute()

        supabase.table("memory_invitations").update({
            "status": "accepted"
        }).eq(
            "id", str(invitation_id)
        ).execute()

        return {"message": "Memory space invitation accepted!"}

    except HTTPException:
        raise
    except Exception as e:
        print("Accept memory invitation error:", str(e))
        raise HTTPException(status_code=500, detail="Could not accept invitation.")

@app.post("/memory-invitations/{invitation_id}/decline")
def decline_memory_invitation(
    invitation_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user=Depends(get_current_user)
):
    try:
        auth_response = supabase.auth.get_user(credentials.credentials)

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(status_code=401, detail="Could not verify your account email.")

        user_email = auth_response.user.email.lower()

        response = supabase.table("memory_invitations").update({
            "status": "declined"
        }).eq(
            "id", str(invitation_id)
        ).eq(
            "invitee_email", user_email
        ).eq(
            "status", "pending"
        ).execute()

        if not response.data:
            raise HTTPException(status_code=404, detail="Pending invitation not found.")

        return {"message": "Invitation declined."}

    except HTTPException:
        raise
    except Exception as e:
        print("Decline memory invitation error:", str(e))
        raise HTTPException(status_code=500, detail="Could not decline invitation.")
    
@app.get("/memory-spaces")
def get_memory_spaces(
    current_user=Depends(get_current_user)
):
    try:
        # Find spaces where the current user is a member
        memberships = supabase.table("memory_members").select(
            "space_id"
        ).eq(
            "user_id", current_user
        ).execute()

        space_ids = [
            item["space_id"] for item in memberships.data
        ]

        if not space_ids:
            return {"spaces": []}

        # Fetch the corresponding memory spaces
        response = supabase.table("memory_spaces").select(
            "*"
        ).in_(
            "id", space_ids
        ).order(
            "created_at", desc=True
        ).execute()

        return {"spaces": response.data}

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch memory spaces: {str(e)}"
        )
@app.get("/memory-spaces/{space_id}/members")
def get_memory_space_members(
    space_id: UUID,
    current_user=Depends(get_current_user)
):
    try:
        # Verify that the current user belongs to this space
        membership = supabase.table("memory_members").select(
            "id"
        ).eq(
            "space_id", str(space_id)
        ).eq(
            "user_id", current_user
        ).execute()

        if not membership.data:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this memory space."
            )

        # Fetch all members and their roles
        response = supabase.table("memory_members").select(
            "user_id, role, joined_at"
        ).eq(
            "space_id", str(space_id)
        ).order(
            "joined_at"
        ).execute()

        members = []

        for member in response.data:
            user_response = supabase.auth.admin.get_user_by_id(
                member["user_id"]
            )

            user = user_response.user

            if user:
                metadata = user.user_metadata or {}

                members.append({
                    "user_id": member["user_id"],
                    "name": metadata.get("full_name")
                        or metadata.get("name")
                        or "Moments Member",
                    "email": user.email,
                    "role": member["role"],
                    "joined_at": member["joined_at"]
                })

        return {
            "space_id": str(space_id),
            "total_members": len(members),
            "members": members
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch memory space members: {str(e)}"
        )
@app.post("/memory-spaces/{space_id}/memories")
def create_memory(
    space_id: UUID,
    memory: MemoryCreate,
    current_user=Depends(get_current_user)
):
    try:
        # Verify that the user belongs to this memory space
        membership = supabase.table("memory_members").select(
            "id"
        ).eq(
            "space_id", str(space_id)
        ).eq(
            "user_id", current_user
        ).execute()

        if not membership.data:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this memory space."
            )

        # Validate memory content
        if memory.memory_type == "text" and not (
            memory.content and memory.content.strip()
        ):
            raise HTTPException(
                status_code=400,
                detail="Text memories must contain content."
            )

        if memory.memory_type in ["photo", "video"] and not memory.media_path:
            raise HTTPException(
                status_code=400,
                detail="Photo and video memories require a media path."
            )

        # Save the memory
        response = supabase.table("memories").insert({
            "space_id": str(space_id),
            "created_by": current_user,
            "memory_type": memory.memory_type,
            "title": memory.title,
            "caption": memory.caption,
            "content": memory.content,
            "media_path": memory.media_path
        }).execute()

        return {
            "message": "Memory added successfully!",
            "memory": response.data[0]
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Could not create memory: {str(e)}"
        )
        
# GET MY TIME CAPSULES

@app.get("/capsules")
def get_my_capsules(
    user_id: str = Depends(get_current_user)
):
    try:
        # Find capsules where the user is a member
        memberships = (
            supabase.table("capsule_members")
            .select("capsule_id, role")
            .eq("user_id", user_id)
            .execute()
        )

        capsule_ids = [
            item["capsule_id"] for item in memberships.data
        ]

        if not capsule_ids:
            return {
                "total": 0,
                "capsules": []
            }

        # Fetch capsule metadata only
        result = (
            supabase.table("capsules")
            .select(
                "id, title, description, visibility, unlock_at, created_at, owner_id"
            )
            .in_("id", capsule_ids)
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "total": len(result.data),
            "capsules": result.data
        }

    except Exception as error:
        print("Capsule retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve your time capsules."
        )

# GET CAPSULE CONTENTS — SECURE UNLOCK

@app.get("/capsules/{capsule_id}/contents")
def get_capsule_contents(
    capsule_id: UUID,
    user_id: str = Depends(get_current_user)
):
    try:
        # 1. Find capsule
        capsule_result = (
            supabase.table("capsules")
            .select("id, title, description, visibility, unlock_at")
            .eq("id", str(capsule_id))
            .execute()
        )

        if not capsule_result.data:
            raise HTTPException(
                status_code=404,
                detail="Time capsule not found."
            )

        capsule = capsule_result.data[0]

        # 2. Verify membership
        membership = (
            supabase.table("capsule_members")
            .select("id")
            .eq("capsule_id", str(capsule_id))
            .eq("user_id", user_id)
            .execute()
        )

        if not membership.data:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this capsule."
            )

        # 3. Check unlock date on the server
        unlock_at = datetime.fromisoformat(
            capsule["unlock_at"].replace("Z", "+00:00")
        )

        if datetime.now(timezone.utc) < unlock_at:
            raise HTTPException(
                status_code=403,
                detail="This time capsule is still locked."
            )

        # 4. Return contents only after unlocking
        items = (
            supabase.table("capsule_items")
            .select("*")
            .eq("capsule_id", str(capsule_id))
            .order("created_at")
            .execute()
        )

        return {
            "message": "Time capsule unlocked!",
            "capsule": capsule,
            "items": items.data
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Capsule access error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not access time capsule."
        )

# ADD MEMORY TO TIME CAPSULE

@app.post("/capsules/{capsule_id}/items")
def add_capsule_item(
    capsule_id: UUID,
    item: CapsuleItemCreate,
    user_id: str = Depends(get_current_user)
):
    try:
        capsule_id_str = str(capsule_id)

        # 1. Check that the capsule exists
        capsule_result = (
            supabase.table("capsules")
            .select("id, unlock_at")
            .eq("id", capsule_id_str)
            .execute()
        )

        if not capsule_result.data:
            raise HTTPException(
                status_code=404,
                detail="Time capsule not found."
            )

        capsule = capsule_result.data[0]

        # 2. Verify capsule membership
        membership = (
            supabase.table("capsule_members")
            .select("id")
            .eq("capsule_id", capsule_id_str)
            .eq("user_id", user_id)
            .execute()
        )

        if not membership.data:
            raise HTTPException(
                status_code=403,
                detail="You are not a member of this capsule."
            )

        # 3. Prevent adding memories after unlock
        unlock_at = datetime.fromisoformat(
            capsule["unlock_at"].replace("Z", "+00:00")
        )

        if datetime.now(timezone.utc) >= unlock_at:
            raise HTTPException(
                status_code=403,
                detail="This capsule is already unlocked."
            )

        # 4. Validate memory content
        text_types = ["letter", "goal", "prediction"]

        if item.item_type in text_types and not (
            item.content and item.content.strip()
        ):
            raise HTTPException(
                status_code=400,
                detail="Please provide memory content."
            )

        media_types = ["photo", "video", "voice_note"]

        if item.item_type in media_types and not item.storage_path:
            raise HTTPException(
                status_code=400,
                detail="A media file is required."
            )

        # 5. Save memory
        result = (
            supabase.table("capsule_items")
            .insert({
                "capsule_id": capsule_id_str,
                "created_by": user_id,
                "item_type": item.item_type,
                "title": item.title,
                "content": item.content,
                "storage_path": item.storage_path
            })
            .execute()
        )

        return {
            "message": "Memory added successfully.",
            "item": result.data[0]
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Capsule item creation error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not add memory to capsule."
        )

# INVITE A MEMBER TO A SHARED CAPSULE

@app.post("/capsules/{capsule_id}/invite")
def invite_capsule_member(
    capsule_id: UUID,
    invitation: CapsuleInviteCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    user_id: str = Depends(get_current_user)
):
    try:
        capsule_id_str = str(capsule_id)
        invitee_email = invitation.invitee_email.strip().lower()

        # Find capsule
        capsule_result = (
            supabase.table("capsules")
            .select("id, owner_id, visibility")
            .eq("id", capsule_id_str)
            .execute()
        )

        if not capsule_result.data:
            raise HTTPException(
                status_code=404,
                detail="Time capsule not found."
            )

        capsule = capsule_result.data[0]

        # Only the owner can invite members
        if capsule["owner_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="Only the capsule owner can invite members."
            )

        # Only shared capsules support invitations
        if capsule["visibility"] != "shared":
            raise HTTPException(
                status_code=400,
                detail="Only shared capsules support invitations."
            )

        # Prevent inviting yourself
        current_user = supabase.auth.get_user(
            credentials.credentials
        )

        if (
            current_user.user
            and current_user.user.email
            and current_user.user.email.lower() == invitee_email
        ):
            raise HTTPException(
                status_code=400,
                detail="You cannot invite yourself."
            )

        # Check whether an invitation already exists
        existing = (
            supabase.table("capsule_invitations")
            .select("id, status")
            .eq("capsule_id", capsule_id_str)
            .eq("invitee_email", invitee_email)
            .execute()
        )

        if existing.data:
            if existing.data[0]["status"] == "pending":
                raise HTTPException(
                    status_code=409,
                    detail="An invitation is already pending."
                )

            supabase.table("capsule_invitations").delete().eq(
                "id", existing.data[0]["id"]
            ).execute()

        # Create invitation
        result = (
            supabase.table("capsule_invitations")
            .insert({
                "capsule_id": capsule_id_str,
                "invited_by": user_id,
                "invitee_email": invitee_email,
                "status": "pending"
            })
            .execute()
        )

        return {
            "message": "Invitation created successfully.",
            "invitation": result.data[0]
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Capsule invitation error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not create invitation."
        )

# ACCEPT A CAPSULE INVITATION

@app.post("/capsule-invitations/{invitation_id}/accept")
def accept_capsule_invitation(
    invitation_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    user_id: str = Depends(get_current_user)
):
    try:
        # Get the authenticated user's email
        auth_response = supabase.auth.get_user(
            credentials.credentials
        )

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(
                status_code=401,
                detail="Could not verify your account."
            )

        user_email = auth_response.user.email.lower()

        # Find invitation
        invitation_result = (
            supabase.table("capsule_invitations")
            .select("*")
            .eq("id", str(invitation_id))
            .execute()
        )

        if not invitation_result.data:
            raise HTTPException(
                status_code=404,
                detail="Invitation not found."
            )

        invitation = invitation_result.data[0]

        # Verify invited email
        if invitation["invitee_email"].lower() != user_email:
            raise HTTPException(
                status_code=403,
                detail="This invitation belongs to another email address."
            )

        if invitation["status"] != "pending":
            raise HTTPException(
                status_code=400,
                detail="This invitation has already been processed."
            )

        capsule_id = invitation["capsule_id"]

        # Add user as capsule member
        supabase.table("capsule_members").insert({
            "capsule_id": capsule_id,
            "user_id": user_id,
            "role": "member"
        }).execute()

        # Mark invitation as accepted
        supabase.table("capsule_invitations").update({
            "status": "accepted"
        }).eq("id", str(invitation_id)).execute()

        return {
            "message": "You have joined the shared time capsule!",
            "capsule_id": capsule_id
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Invitation acceptance error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not accept invitation."
        )

# DECLINE A CAPSULE INVITATION

@app.post("/capsule-invitations/{invitation_id}/decline")
def decline_capsule_invitation(
    invitation_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    user_id: str = Depends(get_current_user)
):
    try:
        auth_response = supabase.auth.get_user(
            credentials.credentials
        )

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(
                status_code=401,
                detail="Could not verify your account."
            )

        user_email = auth_response.user.email.lower()

        invitation_result = (
            supabase.table("capsule_invitations")
            .select("*")
            .eq("id", str(invitation_id))
            .execute()
        )

        if not invitation_result.data:
            raise HTTPException(
                status_code=404,
                detail="Invitation not found."
            )

        invitation = invitation_result.data[0]

        if invitation["invitee_email"].lower() != user_email:
            raise HTTPException(
                status_code=403,
                detail="This invitation belongs to another email address."
            )

        if invitation["status"] != "pending":
            raise HTTPException(
                status_code=400,
                detail="This invitation has already been processed."
            )

        supabase.table("capsule_invitations").update({
            "status": "declined"
        }).eq("id", str(invitation_id)).execute()

        return {
            "message": "Invitation declined successfully."
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Invitation decline error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not decline invitation."
        )

# GET MY CAPSULE INVITATIONS

@app.get("/capsule-invitations")
def get_my_invitations(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    user_id: str = Depends(get_current_user)
):
    try:
        auth_response = supabase.auth.get_user(
            credentials.credentials
        )

        if not auth_response.user or not auth_response.user.email:
            raise HTTPException(
                status_code=401,
                detail="Could not verify your account."
            )

        user_email = auth_response.user.email.lower()

        result = (
            supabase.table("capsule_invitations")
            .select(
                "id, capsule_id, invited_by, invitee_email, status, created_at"
            )
            .eq("invitee_email", user_email)
            .eq("status", "pending")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "total": len(result.data),
            "invitations": result.data
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Invitation retrieval error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve invitations."
        )

# GET INVITATIONS SENT BY CAPSULE OWNER

@app.get("/capsules/{capsule_id}/invitations")
def get_capsule_invitations(
    capsule_id: UUID,
    user_id: str = Depends(get_current_user)
):
    try:
        capsule_result = (
            supabase.table("capsules")
            .select("id, owner_id")
            .eq("id", str(capsule_id))
            .execute()
        )

        if not capsule_result.data:
            raise HTTPException(
                status_code=404,
                detail="Time capsule not found."
            )

        capsule = capsule_result.data[0]

        if capsule["owner_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="Only the capsule owner can view invitations."
            )

        result = (
            supabase.table("capsule_invitations")
            .select("id, invitee_email, status, created_at")
            .eq("capsule_id", str(capsule_id))
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "total": len(result.data),
            "invitations": result.data
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Capsule invitation listing error:", str(error))
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve capsule invitations."
        )
