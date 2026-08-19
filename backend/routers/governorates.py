import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.governorates import GovernoratesService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/governorates", tags=["governorates"])


# ---------- Pydantic Schemas ----------
class GovernoratesData(BaseModel):
    """Entity data schema (for create/update)"""
    name: str
    description: str
    region: str = None
    cover_image: str = None
    latitude: float = None
    longitude: float = None
    is_active: bool = None


class GovernoratesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    name: Optional[str] = None
    description: Optional[str] = None
    region: Optional[str] = None
    cover_image: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None


class GovernoratesResponse(BaseModel):
    """Entity response schema"""
    id: int
    name: str
    description: str
    region: Optional[str] = None
    cover_image: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class GovernoratesListResponse(BaseModel):
    """List response schema"""
    items: List[GovernoratesResponse]
    total: int
    skip: int
    limit: int


class GovernoratesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[GovernoratesData]


class GovernoratesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: GovernoratesUpdateData


class GovernoratesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[GovernoratesBatchUpdateItem]


class GovernoratesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=GovernoratesListResponse)
async def query_governoratess(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query governoratess with filtering, sorting, and pagination"""
    logger.debug(f"Querying governoratess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = GovernoratesService(db)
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
        logger.debug(f"Found {result['total']} governoratess")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid governorates query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying governoratess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=GovernoratesListResponse)
async def query_governoratess_all(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query governoratess with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying governoratess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = GovernoratesService(db)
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
        logger.debug(f"Found {result['total']} governoratess")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid governorates query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying governoratess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=GovernoratesResponse)
async def get_governorates(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single governorates by ID"""
    logger.debug(f"Fetching governorates with id: {id}, fields={fields}")
    
    service = GovernoratesService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Governorates with id {id} not found")
            raise HTTPException(status_code=404, detail="Governorates not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching governorates {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=GovernoratesResponse, status_code=201)
async def create_governorates(
    data: GovernoratesData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new governorates"""
    logger.debug(f"Creating new governorates with data: {data}")
    
    service = GovernoratesService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create governorates")
        
        logger.info(f"Governorates created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating governorates: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating governorates: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[GovernoratesResponse], status_code=201)
async def create_governoratess_batch(
    request: GovernoratesBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple governoratess in a single request"""
    logger.debug(f"Batch creating {len(request.items)} governoratess")
    
    service = GovernoratesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} governoratess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[GovernoratesResponse])
async def update_governoratess_batch(
    request: GovernoratesBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple governoratess in a single request"""
    logger.debug(f"Batch updating {len(request.items)} governoratess")
    
    service = GovernoratesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} governoratess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=GovernoratesResponse)
async def update_governorates(
    id: int,
    data: GovernoratesUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing governorates"""
    logger.debug(f"Updating governorates {id} with data: {data}")

    service = GovernoratesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Governorates with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Governorates not found")
        
        logger.info(f"Governorates {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating governorates {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating governorates {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_governoratess_batch(
    request: GovernoratesBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple governoratess by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} governoratess")
    
    service = GovernoratesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} governoratess successfully")
        return {"message": f"Successfully deleted {deleted_count} governoratess", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_governorates(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single governorates by ID"""
    logger.debug(f"Deleting governorates with id: {id}")
    
    service = GovernoratesService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Governorates with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Governorates not found")
        
        logger.info(f"Governorates {id} deleted successfully")
        return {"message": "Governorates deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting governorates {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")