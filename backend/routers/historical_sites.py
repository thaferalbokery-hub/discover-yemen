import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.historical_sites import Historical_sitesService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/historical_sites", tags=["historical_sites"])


# ---------- Pydantic Schemas ----------
class Historical_sitesData(BaseModel):
    """Entity data schema (for create/update)"""
    name: str
    description: str
    governorate_id: int
    period: str = None
    location: str = None
    latitude: float = None
    longitude: float = None
    image: str = None
    is_active: bool = None


class Historical_sitesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    name: Optional[str] = None
    description: Optional[str] = None
    governorate_id: Optional[int] = None
    period: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image: Optional[str] = None
    is_active: Optional[bool] = None


class Historical_sitesResponse(BaseModel):
    """Entity response schema"""
    id: int
    name: str
    description: str
    governorate_id: int
    period: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image: Optional[str] = None
    is_active: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Historical_sitesListResponse(BaseModel):
    """List response schema"""
    items: List[Historical_sitesResponse]
    total: int
    skip: int
    limit: int


class Historical_sitesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[Historical_sitesData]


class Historical_sitesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: Historical_sitesUpdateData


class Historical_sitesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[Historical_sitesBatchUpdateItem]


class Historical_sitesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=Historical_sitesListResponse)
async def query_historical_sitess(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query historical_sitess with filtering, sorting, and pagination"""
    logger.debug(f"Querying historical_sitess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = Historical_sitesService(db)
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
        logger.debug(f"Found {result['total']} historical_sitess")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid historical_sites query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying historical_sitess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=Historical_sitesListResponse)
async def query_historical_sitess_all(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query historical_sitess with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying historical_sitess: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = Historical_sitesService(db)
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
        logger.debug(f"Found {result['total']} historical_sitess")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid historical_sites query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying historical_sitess: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=Historical_sitesResponse)
async def get_historical_sites(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single historical_sites by ID"""
    logger.debug(f"Fetching historical_sites with id: {id}, fields={fields}")
    
    service = Historical_sitesService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Historical_sites with id {id} not found")
            raise HTTPException(status_code=404, detail="Historical_sites not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching historical_sites {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=Historical_sitesResponse, status_code=201)
async def create_historical_sites(
    data: Historical_sitesData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new historical_sites"""
    logger.debug(f"Creating new historical_sites with data: {data}")
    
    service = Historical_sitesService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create historical_sites")
        
        logger.info(f"Historical_sites created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating historical_sites: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating historical_sites: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[Historical_sitesResponse], status_code=201)
async def create_historical_sitess_batch(
    request: Historical_sitesBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple historical_sitess in a single request"""
    logger.debug(f"Batch creating {len(request.items)} historical_sitess")
    
    service = Historical_sitesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} historical_sitess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[Historical_sitesResponse])
async def update_historical_sitess_batch(
    request: Historical_sitesBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple historical_sitess in a single request"""
    logger.debug(f"Batch updating {len(request.items)} historical_sitess")
    
    service = Historical_sitesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} historical_sitess successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=Historical_sitesResponse)
async def update_historical_sites(
    id: int,
    data: Historical_sitesUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing historical_sites"""
    logger.debug(f"Updating historical_sites {id} with data: {data}")

    service = Historical_sitesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Historical_sites with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Historical_sites not found")
        
        logger.info(f"Historical_sites {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating historical_sites {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating historical_sites {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_historical_sitess_batch(
    request: Historical_sitesBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple historical_sitess by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} historical_sitess")
    
    service = Historical_sitesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} historical_sitess successfully")
        return {"message": f"Successfully deleted {deleted_count} historical_sitess", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_historical_sites(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single historical_sites by ID"""
    logger.debug(f"Deleting historical_sites with id: {id}")
    
    service = Historical_sitesService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Historical_sites with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Historical_sites not found")
        
        logger.info(f"Historical_sites {id} deleted successfully")
        return {"message": "Historical_sites deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting historical_sites {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")