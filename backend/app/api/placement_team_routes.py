from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.schemas.placement_team import PlacementTeamCreate, PlacementTeamUpdate, PlacementTeamResponse
from app.database.models import PlacementTeam, User
from app.auth.dependencies import get_current_active_user

router = APIRouter(prefix="/placement-team", tags=["placement-team"])

@router.get("", response_model=List[PlacementTeamResponse])
def get_team(db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    return db.query(PlacementTeam).all()

@router.post("", response_model=PlacementTeamResponse)
def create_team(data: PlacementTeamCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    db_obj = PlacementTeam(**data.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.put("/{id}", response_model=PlacementTeamResponse)
def update_team(id: int, data: PlacementTeamUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    db_obj = db.query(PlacementTeam).filter(PlacementTeam.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(db_obj, key, value)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    db_obj = db.query(PlacementTeam).filter(PlacementTeam.id == id).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(db_obj)
    db.commit()
    return None
