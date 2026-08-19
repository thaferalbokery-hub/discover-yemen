import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.markets import MarketsService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/markets", tags=["markets"])


# ---------- Pydantic Schemas ----------
class MarketsData(BaseModel):
    """Entity data schema (for create/update)"""
    name: str
    description: str
    governorate_id: int
    market_type: str = None
    location: str = None
    image: str = None
    latitude: float = None
    longitude: float = None
    is_active: bool = None


class MarketsUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    name: Optional[str] = None
    description: Optional[str] = None
    governorate_id: Optional[int] = None
    market_type: Optional[str] = None
    location: Optional[str] = None
    image: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None


class MarketsResponse(BaseModel):
    """Entity response schema"""
    id: int
    name: str
    description: str
    governorate_id: int
    market_type: Optional[str] = None
    location: Optional[str] = None
    image: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_active: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MarketsListResponse(BaseModel):
    """List response schema"""
    items: List[MarketsResponse]
    total: int
    skip: int
    limit: int


class MarketsBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[MarketsData]


class MarketsBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: MarketsUpdateData


class MarketsBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[MarketsBatchUpdateItem]


class MarketsBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=MarketsListResponse)
async def query_marketss(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query marketss with filtering, sorting, and pagination"""
    logger.debug(f"Querying marketss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = MarketsService(db)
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
        logger.debug(f"Found {result['total']} marketss")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid markets query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying marketss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=MarketsListResponse)
async def query_marketss_all(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query marketss with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying marketss: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = MarketsService(db)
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
        logger.debug(f"Found {result['total']} marketss")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid markets query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying marketss: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=MarketsResponse)
async def get_markets(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single markets by ID"""
    logger.debug(f"Fetching markets with id: {id}, fields={fields}")
    
    service = MarketsService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"Markets with id {id} not found")
            raise HTTPException(status_code=404, detail="Markets not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching markets {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=MarketsResponse, status_code=201)
async def create_markets(
    data: MarketsData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new markets"""
    logger.debug(f"Creating new markets with data: {data}")
    
    service = MarketsService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create markets")
        
        logger.info(f"Markets created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating markets: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating markets: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[MarketsResponse], status_code=201)
async def create_marketss_batch(
    request: MarketsBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple marketss in a single request"""
    logger.debug(f"Batch creating {len(request.items)} marketss")
    
    service = MarketsService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} marketss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[MarketsResponse])
async def update_marketss_batch(
    request: MarketsBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple marketss in a single request"""
    logger.debug(f"Batch updating {len(request.items)} marketss")
    
    service = MarketsService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} marketss successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=MarketsResponse)
async def update_markets(
    id: int,
    data: MarketsUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing markets"""
    logger.debug(f"Updating markets {id} with data: {data}")

    service = MarketsService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"Markets with id {id} not found for update")
            raise HTTPException(status_code=404, detail="Markets not found")
        
        logger.info(f"Markets {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating markets {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating markets {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_marketss_batch(
    request: MarketsBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple marketss by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} marketss")
    
    service = MarketsService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} marketss successfully")
        return {"message": f"Successfully deleted {deleted_count} marketss", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_markets(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single markets by ID"""
    logger.debug(f"Deleting markets with id: {id}")
    
    service = MarketsService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"Markets with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="Markets not found")
        
        logger.info(f"Markets {id} deleted successfully")
        return {"message": "Markets deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting markets {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")