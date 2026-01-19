// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Drive {
    struct FileRecord {
        string cid;
        address owner;
        uint256 uploadedAt;
        string name;
        string fileType;
    }

    mapping(string => FileRecord) private files;
    mapping(address => string[]) private userFiles;
    mapping(string => mapping(address => bool)) private access;

    event FileUploaded(address indexed owner, string cid, string name, string fileType);
    event AccessGranted(address indexed owner, string cid, address indexed grantee);
    event AccessRevoked(address indexed owner, string cid, address indexed grantee);

    modifier onlyOwner(string memory cid) {
        require(files[cid].owner == msg.sender, "Not file owner");
        _;
    }

    function upload(string calldata cid, string calldata name, string calldata fileType) external {
        require(bytes(cid).length > 0, "CID empty");
        require(bytes(files[cid].cid).length == 0, "CID already registered");

        files[cid] = FileRecord({
            cid: cid,
            owner: msg.sender,
            uploadedAt: block.timestamp,
            name: name,
            fileType: fileType
        });

        userFiles[msg.sender].push(cid);
        access[cid][msg.sender] = true;

        emit FileUploaded(msg.sender, cid, name, fileType);
    }

    function grantAccess(string calldata cid, address grantee) external onlyOwner(cid) {
        require(grantee != address(0), "Invalid address");
        access[cid][grantee] = true;
        emit AccessGranted(msg.sender, cid, grantee);
    }

    function revokeAccess(string calldata cid, address grantee) external onlyOwner(cid) {
        require(grantee != address(0), "Invalid address");
        access[cid][grantee] = false;
        emit AccessRevoked(msg.sender, cid, grantee);
    }

    function getFile(string calldata cid) external view returns (FileRecord memory) {
        require(access[cid][msg.sender], "Access denied");
        require(bytes(files[cid].cid).length > 0, "File not found");
        return files[cid];
    }

    function listMyFiles() external view returns (FileRecord[] memory) {
        string[] memory cids = userFiles[msg.sender];
        FileRecord[] memory out = new FileRecord[](cids.length);

        for (uint256 i = 0; i < cids.length; i++) {
            out[i] = files[cids[i]];
        }
        return out;
    }
}
