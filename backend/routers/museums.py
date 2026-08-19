import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.museums import MuseumsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/museums", tags=["museums"])


# ---------- Pydantic Schemas ----------
class MuseumsData(BaseModel):
    """Entity data schema (for create/update)"""
    name: str
    description: str
    governorate_id: int
    address: str = None
    image: str = None
    opening_hours: str = None
    phone: str = None
    email: str = None
    latitude: float = None
    longitude: float = None
    is_active: bool = None


class MuseumsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    name: Optional[str] = None
    description: Optional[str] = None
    governorate_id: Optional[int] = None
    address: Optional[str] = None
    image: Optional[str] = None
    opening_hours: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None


class MuseumsResponse(BaseModel):
    """Entity response schema"""
    id: int
    name: str
    description: str
    governorate_id: int
    address: Optional[str] = None
    image: Optional[str] = None
    opening_hours: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MuseumsListResponse(BaseModel):
    """List response schema"""
    items: List[MuseumsResponse]
    total: int
    skip: int
    limit: int


class MuseumsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[MuseumsData]


class MuseumsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: MuseumsUpdateData


class MuseumsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[MuseumsBatchUpdateItem]


class MuseumsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=MuseumsListResponse)
async def query_museumss(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query museumss with filtering, sorting, and pagination"""
    logger.debug(f"Querying museumss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = MuseumsService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")
        
        result = await service.get_list(
            skip=skip, 
            limit=limit,
            query_dict=query_dict,
            sort=sort,
        )
        logger.debug(f"Found {result['total']} museumss")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid museums query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying museumss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=MuseumsListResponse)
async def query_museumss_all(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query museumss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying museumss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = MuseumsService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")

        result = await service.get_list(
            skip=skip,
            limit=limit,
            query_dict=query_dict,
            sort=sort
        )
        logger.debug(f"Found {result['total']} museumss")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid museums query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying museumss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=MuseumsResponse)
async def get_museums(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single museums by ID"""
    logger.debug(f"Fetching museums with id: {id}, fields={fields}")
    
    service = MuseumsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Museums with id {id} not found")
            raise HTTPException(status_code=404, detail="Museums not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching museums {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=MuseumsResponse, status_code=201)
async def create_museums(
    data: MuseumsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new museums"""
    logger.debug(f"Creating new museums with data: {data}")
    
    service = MuseumsService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create museums")
        
        logger.info(f"Museums created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating museums: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating museums: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[MuseumsResponse], status_code=201)
async def create_museumss_batch(
    request: MuseumsBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple museumss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} museumss")
    
    service = MuseumsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} museumss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[MuseumsResponse])
async def update_museumss_batch(
    request: MuseumsBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple museumss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} museumss")
    
    service = MuseumsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} museumss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=MuseumsResponse)
async def update_museums(
    id: int,
    data: MuseumsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing museums"""
    logger.debug(f"Updating museums {id} with data: {data}")

    service = MuseumsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Museums with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Museums not found")
        
        logger.info(f"Museums {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating museums {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating museums {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_museumss_batch(
    request: MuseumsBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple museumss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} museumss")
    
    service = MuseumsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} museumss successfully")
        return {"message": f"Successfully deleted {deleted_count} museumss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_museums(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single museums by ID"""
    logger.debug(f"Deleting museums with id: {id}")
    
    service = MuseumsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Museums with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Museums not found")
        
        logger.info(f"Museums {id} deleted successfully")
        return {"message": "Museums deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting museums {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")