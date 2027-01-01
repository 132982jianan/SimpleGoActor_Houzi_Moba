package model

/*
运维后台强制下架拍单并退款退货请求参数
*/
type AdminCancelAuctionRequest struct {
	AuctionID int64  `json:"auctionId"`
	Reason    string `json:"reason"`
}
